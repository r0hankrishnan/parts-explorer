# Glossary: bearing terms in plain words

Think of a skateboard wheel: the bearing is the steel ring inside the wheel that lets it spin smoothly on the axle. In Alex's robot arm joint:

- Shaft: the rod that turns (the arm's pivot). Its diameter is known from the CAD model.
- Bearing: a ring that sits around the shaft so it can spin with little friction. An inner ring grips the shaft, an outer ring sits in the housing, and steel balls roll between them.
  - Bore (of the bearing): the hole in the middle. It must match the shaft diameter.
  - Outer diameter: how big around the bearing is.
  - Width: how thick it is along the shaft.
- Housing: the solid part the bearing presses into (the arm's frame around the joint).
  - Housing bore: the hole machined into the housing for the bearing. The bearing's outer diameter must fit in it. "Bore" just means hole, so the bearing's bore and the housing's bore are two different holes.
  - Axial space: how much room the housing leaves along the shaft. The bearing's width must fit in it.
  - Housing outside diameter: how big around the housing block is. It starts at 50 mm and is always at least the housing bore plus 6 mm (a 3 mm wall on each side).

"Does it fit?" is two checks: bearing outer diameter no bigger than the housing bore, and bearing width no bigger than the axial space. Dragging the housing wall in the app changes the housing bore.

- Deep groove ball bearing: the all-rounder; takes radial load (sideways) and light axial load (along the shaft).
- Angular contact ball bearing: takes combined radial and axial load; usually mounted in pairs.
- Dynamic load rating (Cr): how much load the bearing is rated for, in kN. Higher means stronger.
- Shoulder (da, Da): the step on the shaft or in the housing that the bearing sits against. The catalog's da_min and Da_max say how tall those steps should be.
- Fillet radius / chamfer (r_min): the rounded corner where a shoulder meets a surface. The fillet must be smaller than the bearing's chamfer or the bearing won't sit flat.
- Press fit: mounting a bearing by pressing it into a slightly tight hole.

NSK is one of the world's largest bearing manufacturers (Japanese, alongside SKF and Timken). It is a maker, not a store; NSK bearings are sold through distributors such as RS and McMaster-Carr. We use NSK's online catalog because it publishes exact sizes, load ratings and a page per bearing. Bearing sizes follow an international (ISO) standard, so a 6204 from NSK is the same size as a 6204 from any maker.
