import Std

/- Propositions here are structured contents. Truth, knowledge, and
   accessibility are supplied by the interpretation. Modal possibility
   at w is existence of an accessible witness. -/
namespace Fitch
structure Frame (World Content : Type) where
  truth : World → Content → Prop
  knows : World → Content → Prop
  access : World → World → Prop
  mixed : Content → Content
  meaning : ∀ w p, truth w (mixed p) ↔ truth w p ∧ ¬ knows w p
  factive : ∀ w p, knows w p → truth w p
  projectLeft : ∀ w p, knows w (mixed p) → knows w p

variable {W C : Type} (m : Frame W C)
def Knowable (w : W) (q : C) := ∃ v, m.access w v ∧ m.knows v q

theorem mixed_unknowable (w : W) (p : C) : ¬ Knowable m w (m.mixed p) := by
  rintro ⟨v, _, h⟩
  exact ((m.meaning v p).1 (m.factive v _ h)).2 (m.projectLeft v p h)

-- The proof only instantiates knowability at this particular mixed content.
theorem double_negation (w : W) (p : C)
    (knowableMixed : m.truth w (m.mixed p) → Knowable m w (m.mixed p))
    (hp : m.truth w p) : ¬ ¬ m.knows w p := by
  intro unknown
  exact mixed_unknowable m w p (knowableMixed ((m.meaning w p).2 ⟨hp, unknown⟩))

theorem with_stability (w : W) (p : C)
    (knowableMixed : m.truth w (m.mixed p) → Knowable m w (m.mixed p))
    (stable : (¬ ¬ m.knows w p) → m.knows w p)
    (hp : m.truth w p) : m.knows w p :=
  stable (double_negation m w p knowableMixed hp)

theorem classical_result (w : W) (p : C)
    (knowableMixed : m.truth w (m.mixed p) → Knowable m w (m.mixed p))
    (hp : m.truth w p) : m.knows w p :=
  with_stability m w p knowableMixed Classical.byContradiction hp

-- A model of atom-restricted knowability. False = actual world, true = alternative world.
-- 0 is a single empirical atom; q+1 expresses q and q is unknown.
-- In the alternative world every true content is known, so all mixed contents are false.
def truth : Bool → Nat → Prop
  | _, 0 => True
  | true, _ + 1 => False
  | false, q + 1 => truth false q
def exampleFrame : Frame Bool Nat where
  truth := truth
  knows := fun w q => w = true ∧ truth w q
  access := fun _ _ => True
  mixed := Nat.succ
  meaning := by intro w p; cases w <;> simp [truth]
  factive := fun _ _ h => h.2
  projectLeft := by
    intro w p h
    obtain ⟨rfl, impossible⟩ := h
    exact False.elim impossible

theorem restricted_countermodel :
    (∀ w, exampleFrame.truth w 0 → Knowable exampleFrame w 0) ∧
    (exampleFrame.truth false 0 ∧ ¬ exampleFrame.knows false 0) ∧
    ¬ Knowable exampleFrame false (exampleFrame.mixed 0) := by
  refine ⟨fun _ _ => ⟨true, trivial, rfl, trivial⟩, ⟨trivial, ?_⟩,
    mixed_unknowable _ _ _⟩
  intro h
  exact Bool.noConfusion h.1

#print axioms double_negation
#print axioms with_stability
#print axioms classical_result
#print axioms restricted_countermodel
end Fitch
