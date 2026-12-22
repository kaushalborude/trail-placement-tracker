export const stages = ['Applied', 'Interview', 'Offer', 'Closed']

export function validate(data) {
  const item = {}
  for (const key of ['company', 'role']) {
    const value = data?.[key]
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 80)
      throw new RangeError('Enter 1–80 characters for ' + key)
    item[key] = value.trim()
  }
  if (!stages.includes(data.stage)) throw new RangeError('Choose a valid stage')
  const day = data.followUp
  if (typeof day !== 'string' || (day && (!/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      day.startsWith('0000-') || !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0,10) !== day)))
    throw new RangeError('Choose a valid follow-up date')
  return {...item, stage:data.stage, followUp:data.stage === 'Closed' ? '' : day}
}

export function visible(items, stage, query) {
  return items.filter(x => (!stage || x.stage === stage) &&
    [x.company,x.role].some(s => s.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a,b) => (a.followUp || '9999-99-99').localeCompare(b.followUp || '9999-99-99'))
}
