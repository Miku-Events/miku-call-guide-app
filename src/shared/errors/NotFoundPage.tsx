import { Button } from '@astryxdesign/core/Button'
import { RecoveryPageShell } from './RecoveryPageShell'

export function NotFoundPage() {
  return (
    <RecoveryPageShell>
      <section className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-12">
        <h1 className="text-2xl font-bold">찾는 페이지가 없어요</h1>
        <p className="text-[var(--color-text-secondary)]">
          주소가 바뀌었거나 없어진 페이지예요. 곡 목록에서 다시 찾아 주세요.
        </p>
        <div>
          <Button href="/" label="곡 목록으로 돌아가기" variant="secondary" />
        </div>
      </section>
    </RecoveryPageShell>
  )
}
