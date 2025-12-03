/**
 * Format remaining time in a human-readable format
 */
export function formatRemainingTime(hours: number): string {
  if (hours < 0) {
    return 'Already exceeded threshold';
  }

  const days = Math.floor(hours / 24);
  const remainingHours = Math.floor(hours % 24);
  const minutes = Math.floor((hours % 1) * 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  if (remainingHours > 0)
    parts.push(`${remainingHours} hour${remainingHours !== 1 ? 's' : ''}`);
  if (minutes > 0 && days === 0)
    parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);

  return parts.length > 0 ? parts.join(', ') : 'Less than 1 minute';
}
