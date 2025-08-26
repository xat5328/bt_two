use starknet::{ContractAddress};

// === Math Sprint (Correct answers in N seconds) ===
// Players answer arithmetic problems; contract records last and best scores.

#[derive(Copy, Drop, Serde, Debug)]
#[dojo::model]
pub struct PlayerMath {
    #[key]
    pub player: ContractAddress,
    pub last_score: u32,   // last number of correct answers
    pub best_score: u32,   // best (highest) correct answers achieved
}

#[derive(Copy, Drop, Serde, Debug)]
#[dojo::model]
pub struct MathSession {
    #[key]
    pub player: ContractAddress,
    pub duration_secs: u32, // chosen test duration in seconds (>= 10, <= 300)
    pub active: bool,       // whether a quiz is currently active
}
