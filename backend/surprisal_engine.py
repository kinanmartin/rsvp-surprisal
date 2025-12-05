import torch
import numpy as np
from transformers import AutoModelForCausalLM, AutoTokenizer
import math

# Load model globally to avoid reloading on every request
# Using distilgpt2 for speed and lower memory usage
MODEL_NAME = "distilgpt2"
print(f"Loading {MODEL_NAME} model...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForCausalLM.from_pretrained(MODEL_NAME)
model.eval()
print("Model loaded.")

def calculate_surprisal(text: str):
    """
    Calculates the surprisal for each word in the text.
    Returns a list of dictionaries: {"word": str, "surprisal": float}
    """
    if not text.strip():
        return []

    # 1. Tokenize with offsets to align back to words
    inputs = tokenizer(text, return_tensors="pt", return_offsets_mapping=True)
    input_ids = inputs.input_ids
    offset_mapping = inputs.offset_mapping[0] # Shape: (num_tokens, 2)
    
    with torch.no_grad():
        outputs = model(input_ids)
        logits = outputs.logits

    # 2. Calculate probabilities and surprisals
    # Shift logits and labels so that we predict the next token
    # logits[0, :-1, :] predicts input_ids[0, 1:]
    shift_logits = logits[0, :-1, :].contiguous()
    shift_labels = input_ids[0, 1:].contiguous()

    # CrossEntropyLoss returns the negative log likelihood (surprisal base e)
    # We want per-token loss. reduction='none' gives us loss per token.
    loss_fct = torch.nn.CrossEntropyLoss(reduction='none')
    token_surprisals = loss_fct(shift_logits, shift_labels)
    
    # Prepend 0 for the first token (or a default value) since it has no context
    # Usually we assign it some prior or just 0. Let's use 0.
    token_surprisals = torch.cat((torch.tensor([0.0]), token_surprisals))

    # Convert to list
    token_surprisals_list = token_surprisals.tolist()
    tokens = tokenizer.convert_ids_to_tokens(input_ids[0])
    
    # 3. Align tokens to words
    # We will reconstruct words based on the original text and offset mapping
    
    words_data = []
    
    # Simple whitespace splitting for the "target" words
    # Note: This is a naive alignment. A better way is to iterate through tokens 
    # and group them by the word they fall into.
    
    # Let's map char_index -> word_index
    # We'll split the text by whitespace to get our "user-facing words"
    # and then match the token offsets to these words.
    
    original_words = text.split()
    word_spans = []
    current_idx = 0
    
    # Find start/end char indices for each word in original text
    for word in original_words:
        start = text.find(word, current_idx)
        end = start + len(word)
        word_spans.append({"word": word, "start": start, "end": end, "surprisal_sum": 0.0, "token_count": 0})
        current_idx = end
    
    # Iterate through tokens and assign their surprisal to the corresponding word
    for i, (start, end) in enumerate(offset_mapping):
        surprisal = token_surprisals_list[i]
        
        # Find which word this token belongs to
        # A token belongs to a word if it overlaps significantly or is contained
        # We'll check which word span contains the token's midpoint
        token_mid = (start + end) / 2
        
        for w_idx, span in enumerate(word_spans):
            if span["start"] <= token_mid < span["end"]:
                word_spans[w_idx]["surprisal_sum"] += surprisal
                word_spans[w_idx]["token_count"] += 1
                break
                
    # Format output
    result = []
    for span in word_spans:
        result.append({
            "word": span["word"],
            "surprisal": span["surprisal_sum"] 
            # We use sum because P(word) = P(t1, t2) = P(t1)*P(t2|t1) -> log sum
        })
        
    return result

if __name__ == "__main__":
    # Test
    sample = "The quick brown fox jumps over the lazy dog."
    print(calculate_surprisal(sample))
