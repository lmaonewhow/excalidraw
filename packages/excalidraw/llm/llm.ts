import { LLMAdapter } from "./types";
import { MockLLMAdapter } from "./MockLLM";

class LLMService {
  private adapter: LLMAdapter;

  constructor(adapter: LLMAdapter) {
    this.adapter = adapter;
  }

  public setAdapter(adapter: LLMAdapter) {
    this.adapter = adapter;
  }

  public async generate(prompt: string): Promise<string> {
    return this.adapter.generate(prompt);
  }
}

export const llmService = new LLMService(new MockLLMAdapter());
