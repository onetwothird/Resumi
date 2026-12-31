export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI features aren't set up on this server yet. See the setup page.");
    this.name = "AiNotConfiguredError";
  }
}

/** A failure whose message is safe to show the person using the app. */
export class AiUserError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
    this.name = "AiUserError";
  }
}
