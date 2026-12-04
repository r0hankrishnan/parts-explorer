// One-sentence tooltips from docs/glossary.md (style guide §11 Terms).
export const GLOSSARY = {
  Bore: 'The housing bore is the hole machined into the housing for the bearing; the bearing’s outer diameter must fit in it.',
  Width: 'How much room the housing leaves along the shaft; the bearing’s width must fit in it.',
  'Outside diameter': 'How big around the housing block is: at least 50 mm and always the housing bore plus 6 mm.',
  'Load rating': 'Dynamic load rating (Cr): how much load the bearing is rated for, in kN; higher means stronger.',
  Shoulder: 'The step on the shaft or in the housing that the bearing sits against.',
  'Press fit': 'Mounting a bearing by pressing it into a slightly tight hole.',
  Load: 'The force the bearing has to carry, in kN. Leave blank if you don’t know it.',
  Buy: 'NSK sells through distributors such as RS and McMaster-Carr.',
} as const

export type Term = keyof typeof GLOSSARY
