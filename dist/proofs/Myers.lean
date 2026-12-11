import Std

/- Myers' paradox. Run with Lean 4.35.0-rc4: lean Myers.lean.
   Global truth preservation defines entailment. Contents need no identity
   principle relating them to their extensions. O aggregates agents and times. -/
namespace Myers
variable {World Content : Type}
variable (T O : World → Content → Prop)
def Stronger (q p : Content) : Prop :=
  (∀ w, T w q → T w p) ∧ ¬ (∀ w, T w p → T w q)
def Clear (w : World) (p : Content) : Prop :=
  ¬ ∃ q, Stronger T q p ∧ O w q ∧ T w q

section ClassicalCase
variable {T O} {p s : Content}
-- s expresses p together with the claim that its strict strengthenings
-- have no accurate occurrences.
variable (spec : ∀ w, T w s ↔ T w p ∧ Clear T O w p)
include spec

theorem exact_strictness : Stronger T s p ↔ ∃ w, T w p ∧ ¬ Clear T O w p := by
  classical
  constructor
  · intro h
    apply Classical.byContradiction
    intro hnone
    apply h.2
    intro w hp
    exact (spec w).2 ⟨hp, Classical.byContradiction (fun hn => hnone ⟨w,hp,hn⟩)⟩
  · rintro ⟨w, hp, hn⟩
    exact ⟨fun v hv => ((spec v).1 hv).1,
      fun h => hn (((spec w).1 (h w hp)).2)⟩

theorem obstruction (hs : Stronger T s p) (w : World) :
    ¬ (O w s ∧ T w s) := by
  rintro ⟨ho, ht⟩
  exact ((spec w).1 ht).2 ⟨s, hs, ho, ht⟩

-- Local cover only needs to cover accurate occurrences, and can contain
-- many distinct contents. Each covered content merely entails s locally.
theorem covered_side {w : World} (hs : Stronger T s p) (ho : O w s)
    (cover : ∀ q, Stronger T q p → O w q → T w q → T w s) : ¬ T w p := by
  intro hp
  have hn : ¬ T w s := fun h => obstruction spec hs w ⟨ho, h⟩
  apply hn
  apply (spec w).2
  refine ⟨hp, ?_⟩
  rintro ⟨q, hq, oq, tq⟩
  exact hn (cover q hq oq tq)

theorem outside_witness {w : World} (hs : Stronger T s p)
    (ho : O w s) (hp : T w p) :
    ∃ q, Stronger T q p ∧ O w q ∧ T w q ∧ ¬ (∀ v, T v q → T v s) := by
  classical
  have hn : ¬ T w s := fun h => obstruction spec hs w ⟨ho, h⟩
  have hc : ¬ Clear T O w p := fun h => hn ((spec w).2 ⟨hp,h⟩)
  obtain ⟨q,hq,oq,tq⟩ := Classical.byContradiction fun h => hc h
  exact ⟨q,hq,oq,tq,fun h => hn (h w tq)⟩
end ClassicalCase

-- Boundary model: distinct coextensive contents, only the second occurs;
-- no strict strengthening exists. The mixed content can occur accurately.
example :
    let t := fun (_ : Unit) (_ : Bool) => True
    let o := fun (_ : Unit) (c : Bool) => c = true
    (∀ w, t w true ↔ t w false ∧ Clear t o w false) ∧
    (o () true ∧ t () true) ∧ ¬ o () false := by
  dsimp [Clear, Stronger]
  simp

namespace LP
inductive V | yes | no | both deriving DecidableEq, Repr
open V
def neg : V → V | yes => no | no => yes | both => both
def meet : V → V → V
  | no, _ | _, no => no
  | yes, v | v, yes => v
  | both, both => both
def designated : V → Bool | no => false | _ => true

-- With precisely one relevant, definitely occurring entry on each side,
-- using LP negation for 'none', and equality of full semantic values.
def side (p r : V) : Prop := r = neg (meet p r)
theorem bilateral_table (p r n : V) :
    (side p r ∧ side (neg p) n) ↔
      ((p,r,n) = (yes,both,yes) ∨ (p,r,n) = (no,yes,both) ∨
       (p,r,n) = (both,both,both)) := by
  unfold side
  cases p <;> cases r <;> cases n <;> decide

-- A result independent of which connectives define the test.
-- 'below' orders values by inclusion of truth/falsity information.
def below (x y : V) : Prop := x = y ∨ y = both
theorem monotone_extension (f : V → V)
    (mono : ∀ x y, below x y → below (f x) (f y))
    (hy : f yes = no) (hn : f no = yes) : f both = both := by
  have a := mono yes both (Or.inr rfl)
  have b := mono no both (Or.inr rfl)
  rw [hy] at a
  rw [hn] at b
  cases h : f both <;> simp_all [below]

-- A 'none designated' test reads the designation status externally.
def absent (v : V) : V := if designated v then no else yes
theorem sharp_side (p r : V) :
    (r = absent (meet p r)) ↔ (p = no ∧ r = yes) := by
  cases p <;> cases r <;> decide
theorem sharp_bilateral (p r n : V) :
    ¬ (r = absent (meet p r) ∧ n = absent (meet (neg p) n)) := by
  rw [sharp_side, sharp_side]
  cases p <;> simp [neg]
-- Every absence test agreeing on classical inputs is determined by
-- its response k to a glut. The two sides use the same test.
def test (k : V) : V → V | yes => no | no => yes | both => k
def possibleBase (k p : V) := ∃ r n : V,
  r = test k (meet p r) ∧ n = test k (meet (neg p) n)
theorem all_tests (k p : V) :
    possibleBase k p ↔ k = both ∨ (k = yes ∧ p = both) := by
  unfold possibleBase
  have enumerate (f : V → Prop) : (∃ v, f v) ↔ f yes ∨ f no ∨ f both := by
    constructor
    · rintro ⟨v,h⟩
      cases v <;> simp_all
    · rintro (h|h|h)
      · exact ⟨yes,h⟩
      · exact ⟨no,h⟩
      · exact ⟨both,h⟩
  simp only [enumerate]
  cases k <;> cases p <;> decide

-- A direct finite model of the strict-strengthening version. Additional
-- contents may be added freely provided they never occur.
namespace StrictModel
inductive W | scene | positiveWitness | negativeWitness | quietYes | quietNo
  deriving DecidableEq
inductive C | base | opposite | positiveReport | negativeReport | detailYes | detailNo
  deriving DecidableEq
open W C
def worlds := [scene, positiveWitness, negativeWitness, quietYes, quietNo]
def baseVal : W → V
  | scene | positiveWitness | quietYes => yes
  | _ => no
def atWorld (w : W) : C → V
  | base => baseVal w
  | opposite => neg (baseVal w)
  | positiveReport => if w = scene then both else if w = quietYes then yes else no
  | negativeReport => if w = quietNo then yes else no
  | detailYes => if w = positiveWitness then yes else no
  | detailNo => if w = negativeWitness then yes else no
def occurs : W → List C
  | scene => [positiveReport, negativeReport]
  | positiveWitness => [detailYes]
  | negativeWitness => [detailNo]
  | _ => []
def entails (q p : C) := worlds.all fun w =>
  !(designated (atWorld w q)) || designated (atWorld w p)
def strict (q p : C) := entails q p && !(entails p q)
def join (x y : V) := neg (meet (neg x) (neg y))
def report (w : W) (p : C) := neg <|
  ((occurs w).filter (fun q => strict q p)).foldr (fun q v => join (atWorld w q) v) no
theorem report_meanings (w : W) :
    atWorld w positiveReport = meet (baseVal w) (report w base) ∧
    atWorld w negativeReport = meet (neg (baseVal w)) (report w opposite) := by
  cases w <;> decide
theorem singleton_on_each_side :
    (occurs scene).filter (fun q => strict q base) = [positiveReport] ∧
    (occurs scene).filter (fun q => strict q opposite) = [negativeReport] := by decide
theorem scene_values :
    (atWorld scene base, report scene base, report scene opposite) = (yes,both,yes) := by decide
end StrictModel

-- Priest section 5, simplified entailment. One reflexive world, one
-- speaker, all three truth profiles as propositions, M true only,
-- and classical saying and identity. Strict material implication into M
-- is true only for every candidate. Quantification ranges over all three.
def spoken (v : V) : V := if v = both then yes else no
def disj (x y : V) := neg (meet (neg x) (neg y))
def relevantAssertion (v : V) := meet (meet v (disj (neg v) yes)) (spoken v)
def priestG := neg (disj (relevantAssertion yes)
                     (disj (relevantAssertion no) (relevantAssertion both)))
theorem repaired_example :
    priestG = both ∧ spoken (meet priestG yes) = yes ∧
    designated (neg (meet priestG yes)) = true ∧ designated (neg yes) = false := by decide
end LP
end Myers
