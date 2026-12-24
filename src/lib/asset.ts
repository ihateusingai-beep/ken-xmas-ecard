/** Public asset path that works on GitHub project Pages (`base: './'`). */
export function publicUrl(file: string): string {
  const base = import.meta.env.BASE_URL || './'
  const b = base.endsWith('/') ? base : `${base}/`
  const f = file.replace(/^\//, '')
  return `${b}${f}`
}
