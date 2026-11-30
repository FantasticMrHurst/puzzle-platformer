export class TimedSpeechCue {
  private message: string | null = null;
  private remainingMilliseconds = 0;

  public show(message: string, durationMilliseconds: number): void {
    if (message.trim().length === 0) {
      throw new RangeError('message must not be empty');
    }
    if (!Number.isFinite(durationMilliseconds) || durationMilliseconds <= 0) {
      throw new RangeError(
        'durationMilliseconds must be a finite number greater than 0',
      );
    }

    this.message = message;
    this.remainingMilliseconds = durationMilliseconds;
  }

  public advance(deltaMilliseconds: number): string | null {
    if (!Number.isFinite(deltaMilliseconds) || deltaMilliseconds < 0) {
      throw new RangeError(
        'deltaMilliseconds must be a finite number greater than or equal to 0',
      );
    }
    if (this.message === null) return null;

    this.remainingMilliseconds = Math.max(
      0,
      this.remainingMilliseconds - deltaMilliseconds,
    );
    if (this.remainingMilliseconds === 0) {
      this.clear();
      return null;
    }
    return this.message;
  }

  public clear(): void {
    this.message = null;
    this.remainingMilliseconds = 0;
  }

  public getMessage(): string | null {
    return this.message;
  }
}
