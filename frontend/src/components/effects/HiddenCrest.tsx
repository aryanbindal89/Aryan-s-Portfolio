import { Monogram } from '@/components/brand/Monogram'
import { useAppStore } from '@/stores/useAppStore'
import { trackEvent } from '@/services/api'

const CREST_IDS = ['crest-profile', 'crest-journey', 'crest-footer'] as const

/** A faint, optional collectible. Purely for fun — no rewards, nothing gated. */
export function HiddenCrest({ id, className = '' }: { id: (typeof CREST_IDS)[number]; className?: string }) {
  const found = useAppStore((s) => s.crests.includes(id))
  const findCrest = useAppStore((s) => s.findCrest)
  const unlock = useAppStore((s) => s.unlock)
  const onClick = () => {
    if (!findCrest(id)) return
    trackEvent('crest_found')
    const total = useAppStore.getState().crests.length
    if (total >= CREST_IDS.length) unlock('crest-collector', 'Crest Collector', 'All three hidden crests found. Thank you for exploring.')
    else unlock(id, `Hidden crest ${total}/${CREST_IDS.length}`, 'A quiet corner, carefully observed.')
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={found ? 'Hidden crest (collected)' : 'Hidden crest'}
      className={`opacity-[0.12] transition-opacity hover:opacity-80 focus-visible:opacity-100 ${found ? '!opacity-50 text-gold' : 'text-fg'} ${className}`}
    >
      <Monogram size={22} title="" />
    </button>
  )
}
