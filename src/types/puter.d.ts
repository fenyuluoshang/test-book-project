type PuterSpeechEngine = 'standard' | 'neural' | 'long-form' | 'generative'

type PuterTxt2SpeechOptions = {
  provider?: string
  voice?: string
  engine?: PuterSpeechEngine
  language?: string
}

type PuterClient = {
  ai: {
    txt2speech(
      text: string,
      options?: PuterTxt2SpeechOptions
    ): Promise<HTMLAudioElement>
  }
}

declare global {
  interface Window {
    puter?: PuterClient
  }
}

export {}
