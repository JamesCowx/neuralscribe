import torch
import torch.nn.functional as F
from typing import Optional
def generate_text(model, tokenizer, prompt: str, max_length: int = 100, temperature: float = 0.7, top_k: int = 50) -> str:
    model.eval()
    input_ids = tokenizer.encode(prompt, return_tensors='pt')
    with torch.no_grad():
        for _ in range(max_length):
            outputs = model(input_ids)
            logits = outputs[:, -1, :] / temperature
            if top_k > 0: top_k_values, _ = torch.topk(logits, top_k, dim=-1); logits[logits < top_k_values[:, -1:]] = float('-inf')
            probs = F.softmax(logits, dim=-1)
            next_token = torch.multinomial(probs, num_samples=1)
            input_ids = torch.cat([input_ids, next_token], dim=-1)
            if next_token.item() == tokenizer.eos_token_id: break
    return tokenizer.decode(input_ids[0])
