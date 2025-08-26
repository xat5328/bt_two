use dojo_starter::models::*;

// Interface for the Math Sprint game
#[starknet::interface]
pub trait IActions<T> {
    fn start_quiz(ref self: T, duration_secs: u32);
    fn submit_score(ref self: T, correct_answers: u32);
}

// dojo decorator
#[dojo::contract]
pub mod actions {
    use super::IActions;
    use starknet::{ContractAddress, get_caller_address};
    use dojo_starter::models::{PlayerMath, MathSession};

    use dojo::model::ModelStorage;
    use dojo::event::EventStorage;

    const MIN_DURATION: u32 = 10_u32;
    const MAX_DURATION: u32 = 300_u32;

    #[derive(Copy, Drop, Serde)]
    #[dojo::event]
    pub struct QuizStarted {
        #[key]
        pub player: ContractAddress,
        pub duration_secs: u32,
    }

    #[derive(Copy, Drop, Serde)]
    #[dojo::event]
    pub struct ScoreSubmitted {
        #[key]
        pub player: ContractAddress,
        pub score: u32,
        pub best_score: u32,
    }

    #[abi(embed_v0)]
    impl ActionsImpl of IActions<ContractState> {
        /// Start a new quiz with a provided duration (seconds)
        fn start_quiz(ref self: ContractState, mut duration_secs: u32) {
            let mut world = self.world_default();
            let player = get_caller_address();

            if duration_secs < MIN_DURATION { duration_secs = MIN_DURATION; }
            if duration_secs > MAX_DURATION { duration_secs = MAX_DURATION; }

            let session = MathSession { player, duration_secs, active: true };
            world.write_model(@session);

            let stats: PlayerMath = world.read_model(player);
            if stats.player != player {
                let init = PlayerMath { player, last_score: 0_u32, best_score: 0_u32 };
                world.write_model(@init);
            }

            world.emit_event(@QuizStarted { player, duration_secs });
        }

        /// Submit the final score (number of correct answers) and end the quiz
        fn submit_score(ref self: ContractState, correct_answers: u32) {
            let mut world = self.world_default();
            let player = get_caller_address();

            let mut session: MathSession = world.read_model(player);
            if !session.active { return; }
            session.active = false;
            world.write_model(@session);

            let mut stats: PlayerMath = world.read_model(player);
            if stats.player != player {
                stats = PlayerMath { player, last_score: correct_answers, best_score: correct_answers };
            } else {
                stats.last_score = correct_answers;
                if correct_answers > stats.best_score { stats.best_score = correct_answers; }
            }
            world.write_model(@stats);

            world.emit_event(@ScoreSubmitted { player, score: correct_answers, best_score: stats.best_score });
        }
    }

    #[generate_trait]
    impl InternalImpl of InternalTrait {
        /// Use the default namespace "dojo_starter".
        fn world_default(self: @ContractState) -> dojo::world::WorldStorage {
            self.world(@"dojo_starter")
        }
    }
}
