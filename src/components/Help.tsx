// Glossary tooltip (style guide §11 Terms): a Help icon button with one sentence from docs/glossary.md.
import { GLOSSARY, type Term } from '../content/glossary'
import { Help as HelpIcon } from '../ui/icons'
import { Tooltip } from './Tooltip'

export function Help({ term, text, placement = 'top' }: { term?: Term; text?: string; placement?: 'top' | 'bottom' }) {
  const body = text ?? (term ? GLOSSARY[term] : '')
  const key = term ?? 'info'
  return (
    <Tooltip text={body} placement={placement}>
      <button type="button" className="help-btn" data-testid={`help-${key}`} aria-label={term === 'Buy' ? 'Where to buy' : term ? `What is ${term.toLowerCase()}?` : 'More information'}>
        <HelpIcon size={16} aria-hidden="true" />
      </button>
    </Tooltip>
  )
}
