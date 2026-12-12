import { generateChatReply } from "../services/chatService.js";

export async function createChatReply(req, res, next) {
  try {
    const { material, history, message, mode, language } = req.validated;
    const { answer, followUps } = await generateChatReply({
      material,
      history,
      message,
      mode,
      language,
    });
    res.json({ answer, followUps });
  } catch (err) {
    next(err);
  }
}
