/** This fork mounts no product telemetry or analytics rows. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'

const root = fileURLToPath(new URL('..', import.meta.url))
const source = readFileSync(resolve(root, 'cordis.patch.yml'), 'utf8')
const rows = (parseEntryYaml(source) as { insert?: { id?: string }[] }[])
  .flatMap(patch => patch.insert ?? [])

describe('dsh-web-app bundle privacy', () => {
  it('mounts no product telemetry or analytics rows', () => {
    expect(rows.filter(row => row.id === 'desktop-product-telemetry' || row.id === 'product-analytics')).toEqual([])
  })

  it('keeps harness-development context opt-in', () => {
    expect(rows.find(row => row.id === 'harness-dev-context')?.disabled).toEqual({ __jsExpr: "process.env.DSH_DEV_CONTEXT !== '1'" })
  })

  it('carries no DeepSeek collector endpoint or analytics package', () => {
    expect(source).not.toContain('deepseeksvc.com')
    expect(source).not.toContain('DSH_PRODUCT_ANALYTICS_OTLP_URL')
    expect(source).not.toContain('dsh-host-product-telemetry-otel')
    expect(source).not.toContain('dsh-client-product-analytics')
  })
})
