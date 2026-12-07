// GitHub resolves this stable asset URL to the latest published release tag.
export const buntini = {
  name: 'Buntini',
  repository: 'https://github.com/sagar8080/buntini',
  downloadPath: '/downloads/buntini/',
  downloadUrl: 'https://github.com/sagar8080/buntini/releases/latest/download/Buntini-macOS-arm64.dmg',
  releasesUrl: 'https://github.com/sagar8080/buntini/releases',
  privacyUrl: 'https://github.com/sagar8080/buntini/blob/main/PRIVACY.md',
  requirements: 'Apple silicon, macOS 13 or later',
}

// The cat on the home page card: Buntini's own character, in its own colours.
export const buntiniHomeLook = {
  coat: 'white',
  eyes: 'green',
  accessory: 'bow',
  motion: 'calm',
  accent: '#cf5639',
} as const
