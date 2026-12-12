# Nutrition Portion Calculator

A web tool for a doctor. The doctor uses it in a clinic to make a daily food plan for a child or teenager aged 1 to 18 years.

## Language

**Doctor** (bác sĩ):
The person who uses the tool and checks each result.
_Avoid_: user, clinic staff

**Age band** (nhóm tuổi):
One of six age ranges: 1–3, 4–6, 7–9, 10–12, 13–15 and 16–18 years.
_Avoid_: age group, age range

**Requirement** (nhu cầu):
The energy that a person aged 1 to 18 needs each day. The reference formula gives it.
_Avoid_: target

**Target** (năng lượng mục tiêu):
The energy that the doctor chooses to aim for. It starts at the requirement. The doctor can change it.
_Avoid_: requirement

**Activity level** (mức vận động):
The level that the doctor chooses for the person. It changes the requirement.

**Macro split**:
The percentage of the target that comes from protein, fat and carbohydrate.

**Meal split**:
The percentage of the ration for each main meal and each snack.

**Main meal** (bữa chính):
One of three meals in a day.

**Snack** (bữa phụ):
One of one or two extra meals in a day.

**Food group** (nhóm thực phẩm):
One of eight groups: rice, meat, fish, egg, milk, vegetables, fruit and cooking oil.

**Food energy share** (tỷ lệ năng lượng nhóm thực phẩm):
The percentage of the target that comes from one food group. The doctor sets it.
_Avoid_: portion table, food table, nutrient table

**Ration** (khẩu phần):
The grams of each food group for one day. The food energy shares give it.

**Reference source** (nguồn tham chiếu):
The document or formula that gives the reference values.

**Reference values** (giá trị tham chiếu):
The values that the tool starts with, before the doctor changes anything.

**Custom settings**:
Reference values that the doctor has changed. The doctor can reset them to the reference values.
_Avoid_: weights, profile, preset

## Relationships

- The target sets the energy level.
- The food energy shares give the ration for the target.
- The meal split divides the ration among the meals.
- The macro split gives the grams of protein, fat and carbohydrate.
