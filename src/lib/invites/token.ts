export function inviteUrl(publicUrl: string, token: string): string {
  return `${publicUrl}/invite/${token}`;
}
