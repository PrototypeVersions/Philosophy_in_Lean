/- Conditional reconstructions for one agent, action and interpretation of ability.
   Each capital letter is a proposition supplied by the interpretation.
   The case judgments and the interpretive bridge appear as hypotheses. -/
namespace FreeWill

theorem standby_counterexample {R A : Prop}
    (responsible : R) (blocked : ¬ A) : ¬ (R → A) :=
  fun pap => blocked (pap responsible)

theorem fixed_history_inability {D F A : Prop}
    (determinism : D) (settled : D → ¬ F) (bridge : A → F) : ¬ A :=
  fun alternative => settled determinism (bridge alternative)

theorem excuse_from_pap {R A : Prop}
    (inability : ¬ A) (pap : R → A) : ¬ R :=
  fun responsible => inability (pap responsible)

-- Explicit interpretation in which the other two premises hold without the bridge.
theorem missing_bridge_witness :
    True ∧ (True → ¬ False) ∧ True ∧ ¬ (True → False) :=
  ⟨True.intro, fun _ h => h, True.intro, fun bridge => bridge True.intro⟩

#print axioms standby_counterexample
#print axioms fixed_history_inability
#print axioms excuse_from_pap
end FreeWill
