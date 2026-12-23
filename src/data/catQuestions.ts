import type { CatQuestion } from "../domain/selection"
import baseCatQuestionsRaw from "./baseCatQuestions.json"
import { expandedTiuQuestions } from "./tiuExpansion"
import { tiuWawasanQuestions } from "./tiuWawasan"
import { tiuRpulQuestions } from "./tiuRpul"
import { pipExpansionQuestions } from "./pipExpansion"

const baseCatQuestions = baseCatQuestionsRaw as CatQuestion[]

export const standardCatQuestions: CatQuestion[] = [
  ...baseCatQuestions,
  ...pipExpansionQuestions,
  ...expandedTiuQuestions,
  ...tiuWawasanQuestions,
  ...tiuRpulQuestions,
]
