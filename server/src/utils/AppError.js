/**
 * "Expected" errors के लिए: गलत file, खाली PDF वगैरह.
 * इनका message user को दिखाना safe है.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
