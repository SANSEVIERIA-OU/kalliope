// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! End-to-end check with the real model. Runs only when KALLIOPE_MODEL_DIR (the Klein folder)
//! and KALLIOPE_ORT_LIB (the ONNX Runtime library) are set; otherwise it passes without work.

use std::path::PathBuf;

use kalliope_voice::{SILENCE, Voice, VoiceOptions, voice_starts};

#[test]
fn speaks_a_sentence() {
    let (Some(dir), Some(_)) = (
        std::env::var_os("KALLIOPE_MODEL_DIR"),
        std::env::var_os("KALLIOPE_ORT_LIB"),
    ) else {
        eprintln!("skipped: set KALLIOPE_MODEL_DIR and KALLIOPE_ORT_LIB to run");
        return;
    };
    let voice = Voice::load(&PathBuf::from(dir), "Giulia", &VoiceOptions::default()).expect("load");
    // "Sì, sono d'accordo. Posso fare una domanda?" (espeak-style phonemes)
    let phonemes = "sˈiː, sˌono dakːˈɔrdo. pˈɔSo fˈare ˌʊna domˈanda?";
    assert_eq!(voice.chunks(phonemes).len(), 2);
    let audio = voice.synthesize(phonemes).expect("synthesis");
    let seconds = audio.len() as f32 / voice.sample_rate() as f32;
    assert!((2.0..6.0).contains(&seconds), "{seconds} s");
    let rms = (audio.iter().map(|s| s * s).sum::<f32>() / audio.len() as f32).sqrt();
    assert!(
        rms > 0.01 && audio.iter().all(|s| s.is_finite()),
        "rms {rms}"
    );
    // Same input, same audio.
    assert_eq!(voice.synthesize(phonemes).expect("synthesis"), audio);
    assert!(voice.synthesize(" , . ").expect("synthesis").is_empty());
}

/// A sentence said piece by piece, each piece read with the clauses around it, lasts as long as
/// the sentence said in one go: no extra pause at the cuts. Said clause by clause without context,
/// each cut adds the silence that ends and starts an utterance.
#[test]
fn a_sentence_said_in_pieces_keeps_the_pauses_of_the_whole() {
    let (Some(dir), Some(_)) = (
        std::env::var_os("KALLIOPE_MODEL_DIR"),
        std::env::var_os("KALLIOPE_ORT_LIB"),
    ) else {
        eprintln!("skipped: set KALLIOPE_MODEL_DIR and KALLIOPE_ORT_LIB to run");
        return;
    };
    let voice = Voice::load(&PathBuf::from(dir), "Giulia", &VoiceOptions::default()).expect("load");
    let rate = voice.sample_rate() as f32;
    let phonemes = "bʊonʤˈorno a tˈutːɪ, skʊzˈate se skrˈivo invˈeʧe dɪ parlˈare, ˈɔʤːɪ la vˈoʧe non mɪ ajˈuta.";
    let whole = voice.synthesize_chunk(phonemes, 0).unwrap().len() as f32 / rate;
    let clauses: Vec<String> = voice
        .clauses(phonemes)
        .into_iter()
        .map(|(c, _)| c)
        .collect();
    assert_eq!(clauses.len(), 3);
    let mut in_context = 0;
    let mut alone = 0;
    for (i, c) in clauses.iter().enumerate() {
        let before = if i > 0 { clauses[i - 1].as_str() } else { "" };
        let after = clauses.get(i + 1).map_or("", String::as_str);
        let part = voice.synthesize_in_context(before, c, after, 0).unwrap();
        assert!(part.iter().all(|s| s.is_finite()) && !part.is_empty());
        in_context += part.len();
        alone += voice.synthesize_chunk(c, 0).unwrap().len();
    }
    let (in_context, alone) = (in_context as f32 / rate, alone as f32 / rate);
    eprintln!("whole {whole:.2} s, in context {in_context:.2} s, alone {alone:.2} s");
    assert!((in_context - whole).abs() < 0.35, "{in_context} vs {whole}");
    assert!(alone - whole > 0.8, "{alone} vs {whole}");
}

/// Giulia starts an utterance with silence, and her voice rises well past [`SILENCE`] as soon as
/// it begins: the engine announces each piece there, so the words light up with the sound.
#[test]
fn the_voice_begins_after_a_silence_and_rises_at_once() {
    let (Some(dir), Some(_)) = (
        std::env::var_os("KALLIOPE_MODEL_DIR"),
        std::env::var_os("KALLIOPE_ORT_LIB"),
    ) else {
        eprintln!("skipped: set KALLIOPE_MODEL_DIR and KALLIOPE_ORT_LIB to run");
        return;
    };
    let voice = Voice::load(&PathBuf::from(dir), "Giulia", &VoiceOptions::default()).expect("load");
    let audio = voice
        .synthesize("bwɔnʤˈorno a tˈutːi, mi sentˈite bˈɛne?")
        .expect("synthesis");
    let rate = voice.sample_rate() as usize;
    let start = voice_starts(&audio).expect("a voice");
    assert!((rate / 20..rate / 2).contains(&start), "{start}");
    let next = &audio[start..start + rate / 10];
    let rms = (next.iter().map(|s| s * s).sum::<f32>() / next.len() as f32).sqrt();
    assert!(rms > 3.0 * SILENCE, "rms {rms}");
}

/// Giulia says where each word begins to be heard, from the durations the model gives its
/// phonemes: the first word where the voice begins, a word after a pause where its voice comes
/// back.
#[test]
fn says_where_each_word_begins() {
    let (Some(dir), Some(_)) = (
        std::env::var_os("KALLIOPE_MODEL_DIR"),
        std::env::var_os("KALLIOPE_ORT_LIB"),
    ) else {
        eprintln!("skipped: set KALLIOPE_MODEL_DIR and KALLIOPE_ORT_LIB to run");
        return;
    };
    let voice = Voice::load(&PathBuf::from(dir), "Giulia", &VoiceOptions::default()).expect("load");
    let rate = voice.sample_rate() as f32;
    let ms = |samples: usize| samples as f32 / rate * 1000.0;
    let text = "pˈer kwˈanto riɡwˈarda il bilˈanʧo. le spˈeze sˈono aʊmentˈate.";
    let timed = voice.synthesize_timed("", text, "", 0).expect("synthesis");
    let audio = &timed.audio;
    assert_eq!(timed.words.len(), 9, "{:?}", timed.words);
    assert!(
        timed.words.windows(2).all(|w| w[0] < w[1]),
        "{:?}",
        timed.words
    );
    assert!(*timed.words.last().unwrap() < audio.len());
    // The same audio as without the times.
    assert_eq!(
        voice.synthesize_in_context("", text, "", 0).unwrap(),
        *audio
    );
    let voice_at = voice_starts(audio).expect("a voice");
    // The first word is heard from where the voice begins (after the silence that opens an
    // utterance the decoder starts it less early than after a pause inside one).
    assert!(
        timed.words[0] <= voice_at && ms(voice_at - timed.words[0]) < 120.0,
        "voice at {} ms, first word at {} ms",
        ms(voice_at),
        ms(timed.words[0])
    );
    // «le», after the full stop: silence until it begins, its voice right after.
    let le = timed.words[5];
    let rms = |a: &[f32]| (a.iter().map(|s| s * s).sum::<f32>() / a.len().max(1) as f32).sqrt();
    let before = rms(&audio[le - (0.04 * rate) as usize..le]);
    let heard = voice_starts(&audio[le..]).expect("its voice");
    assert!(
        before < SILENCE && ms(heard) < 40.0,
        "level {before} in the 40 ms before «le», its voice {} ms after",
        ms(heard)
    );
    // Said as a piece between its neighbours, the times are those of the piece.
    let piece = voice
        .synthesize_timed(
            "pˈer kwˈanto riɡwˈarda il bilˈanʧo,",
            "le spˈeze",
            "sˈono aʊmentˈate.",
            0,
        )
        .unwrap();
    assert_eq!(piece.words.len(), 2);
    assert!(piece.words[0] < piece.words[1] && piece.words[1] < piece.audio.len());
}

/// Halting from another thread ends a synthesis at once with an error, and every later one too:
/// closing never waits for a piece nobody will hear.
#[test]
fn a_halt_ends_the_synthesis_at_once() {
    let (Some(dir), Some(_)) = (
        std::env::var_os("KALLIOPE_MODEL_DIR"),
        std::env::var_os("KALLIOPE_ORT_LIB"),
    ) else {
        eprintln!("skipped: set KALLIOPE_MODEL_DIR and KALLIOPE_ORT_LIB to run");
        return;
    };
    let options = VoiceOptions {
        threads: 1,
        ..VoiceOptions::default()
    };
    let voice = Voice::load(&PathBuf::from(dir), "Giulia", &options).expect("load");
    // A long piece: about ten seconds of speech, more than a second of work on one thread.
    let phonemes = "kwˈesta ˈɛ ˌʊna frˈaze mˈolto lˈuŋga, kon tˈante parˈɔle, ke la vˈotʃe dˈeve dˈire \
                    pjan pjˈano, sˈɛntsa frˈetta, fˈino ˈalla fˈine dˈɛlla rˈiga.";
    let started = std::time::Instant::now();
    voice.synthesize_chunk(phonemes, 0).expect("synthesis");
    let whole = started.elapsed();
    let halt = voice.halt();
    let started = std::time::Instant::now();
    std::thread::scope(|s| {
        s.spawn(|| {
            std::thread::sleep(whole / 5);
            halt.halt();
        });
        assert!(voice.synthesize_chunk(phonemes, 0).is_err());
    });
    let halted = started.elapsed();
    eprintln!("a whole run {whole:?}, halted after {halted:?}");
    assert!(
        halted < whole * 3 / 5,
        "halted after {halted:?}, a whole run takes {whole:?}"
    );
    assert!(
        voice.synthesize_chunk("sˈiː", 0).is_err(),
        "a halt is for good"
    );
}
