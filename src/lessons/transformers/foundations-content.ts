import type { Section } from "@/lessons/types";

export type TransformerVisualId =
  | "rnn-vs-transformer"
  | "word-in-context"
  | "transformer-pipeline"
  | "weighted-sum"
  | "tensor-shape"
  | "quadratic-growth";

/** Generic sections reuse the shared lesson renderer; `visual` adds the track's own animations. */
export type TransformerSection =
  | Extract<
      Section,
      {
        kind:
          | "prose"
          | "code"
          | "interactive-code"
          | "table"
          | "callout"
          | "list"
          | "image"
          | "image-carousel"
          | "takeaways"
          | "quiz";
      }
    >
  | { kind: "visual"; id: TransformerVisualId; caption?: string };

export type TransformerLesson = {
  slug: string;
  title: string;
  subtitle: string;
  sections: TransformerSection[];
};

const SLUG = "introduction-to-llms-and-transformers";

export const whatIsATransformer: TransformerLesson = {
  slug: "introduction-to-llms-and-transformers",
  title: "Introduction to LLMs and Transformers",
  subtitle: "Attention, context and the architecture behind modern language models",
  sections: [
    {
      kind: "prose",
      body: [
        "A **Transformer** is a neural network architecture that uses **attention** to learn relationships between tokens and produce context-dependent representations.",
        "It was introduced in 2017 in the paper Attention Is All You Need.",
        "GPT, BERT, and T5 are examples of Transformer-based model families.",
      ],
    },
    {
      kind: "prose",
      heading: "1. WHY: Where RNNs and LSTMs fall short",
      body: [
        "Before Transformers, RNNs and LSTMs were commonly used to process sequence data.",
        "They have two major limitations:",
      ],
    },
    {
      kind: "list",
      items: [
        "Sequential processing limits training parallelism.",
        "Relationships between distant tokens can be difficult to learn.",
      ],
    },
    {
      kind: "prose",
      body: [
        "Transformers address these problems using **attention** and parallel processing of token positions during training.",
      ],
    },
    {
      kind: "visual",
      id: "rnn-vs-transformer",
      caption: "An RNN waits for each token, a Transformer sees every position at once",
    },
    {
      kind: "prose",
      heading: "2. INTUITION: The same word in two contexts",
      body: ["Consider two sentences:"],
    },
    {
      kind: "list",
      items: ["Tony deposited money in the bank.", "Tony sat near the river bank."],
    },
    {
      kind: "prose",
      body: [
        "The same word has different meanings depending on its context.",
        "**Attention** helps a Transformer obtain relevant information from other tokens to build a contextual representation.",
      ],
    },
    {
      kind: "visual",
      id: "word-in-context",
      caption: "One token, two contexts, two representations",
    },
    {
      kind: "prose",
      heading: "3. HOW: The basic steps",
      body: ["A Transformer processes input through these basic steps."],
    },
    {
      kind: "visual",
      id: "transformer-pipeline",
      caption: "Following 'The dog is hungry' through a simplified Transformer",
    },
    {
      kind: "callout",
      tone: "info",
      title: "A simplified view",
      body: "This is a simplified architecture. We will study each component separately.",
    },
    {
      kind: "prose",
      heading: "4. EXAMPLE: From a weighted sum to a Transformer layer",
      body: ["### A. Pure Python"],
    },
    {
      kind: "prose",
      body: [
        "**Attention** combines information using calculated weights. For now, we assign these weights manually.",
      ],
    },
    {
      kind: "interactive-code",
      caption: "Weighted aggregation in pure Python",
      code: `values = [2.0, 10.0, 4.0]
weights = [0.1, 0.7, 0.2]

context = sum(
    v * w for v, w in zip(values, weights)
)

print(context)`,
    },
    { kind: "code", language: "text", caption: "Output", code: "8.0" },
    {
      kind: "prose",
      body: ["The value with a higher weight has a greater influence on the result."],
    },
    {
      kind: "visual",
      id: "weighted-sum",
      caption: "Weighted aggregation, one step at a time",
    },
    {
      kind: "prose",
      body: ["### B. PyTorch", "Perform the same operation using tensors."],
    },
    {
      kind: "code",
      language: "python",
      caption: "The same weighted sum with PyTorch tensors",
      code: `import torch

values = torch.tensor([2.0, 10.0, 4.0])
weights = torch.tensor([0.1, 0.7, 0.2])

context = torch.sum(values * weights)

print(context.item())`,
    },
    { kind: "code", language: "text", caption: "Output", code: "8.0" },
    {
      kind: "callout",
      tone: "warn",
      title: "Not the full mechanism",
      body: "These examples demonstrate weighted aggregation, not the complete attention mechanism.",
    },
    {
      kind: "prose",
      body: ["### C. Your first Transformer layer"],
    },
    {
      kind: "code",
      language: "python",
      caption: "An untrained Transformer encoder layer",
      code: `import torch
import torch.nn as nn

# One sequence, four tokens, eight features
x = torch.randn(1, 4, 8)

transformer = nn.TransformerEncoderLayer(
    d_model=8,
    nhead=2,
    batch_first=True
)

output = transformer(x)

print(output.shape)`,
    },
    { kind: "code", language: "text", caption: "Output", code: "torch.Size([1, 4, 8])" },
    {
      kind: "table",
      caption: "Reading the shape",
      headers: ["Dimension", "Meaning"],
      rows: [
        ["1", "Batch size"],
        ["4", "Number of tokens"],
        ["8", "Representation dimension"],
      ],
    },
    {
      kind: "prose",
      body: ["The Transformer changes the numerical representations without changing their shape."],
    },
    {
      kind: "visual",
      id: "tensor-shape",
      caption: "Same shape in, same shape out",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Untrained on purpose",
      body: "This is an untrained encoder layer with random input. You do not need to understand its internal parameters yet.",
    },
    {
      kind: "prose",
      heading: "5. TRADE-OFFS: RNN/LSTM vs Transformer",
      body: [],
    },
    {
      kind: "table",
      caption: "RNN/LSTM vs Transformer",
      headers: ["Feature", "RNN/LSTM", "Transformer"],
      rows: [
        ["Processing", "Sequential", "Parallelizable"],
        ["Long-distance relationships", "More difficult", "Direct attention"],
        ["Training parallelism", "Limited", "High"],
        ["Long-sequence computation", "Lower attention-related cost", "Potentially expensive"],
      ],
    },
    {
      kind: "prose",
      body: ["Standard full self-attention calculates n² attention scores for n tokens."],
    },
    {
      kind: "visual",
      id: "quadratic-growth",
      caption: "Attention scores per head, per layer: O(n²) growth",
    },
    {
      kind: "prose",
      body: ["This makes standard attention expensive for long sequences."],
    },
    {
      kind: "takeaways",
      items: [
        "A **Transformer** uses **attention** to learn relationships between tokens and produce context-dependent representations.",
        "It was introduced in 2017, and GPT, BERT, and T5 are Transformer-based model families.",
        "RNNs and LSTMs process tokens one after another, which limits training parallelism and makes distant relationships harder to learn.",
        "Attention gives a token direct access to relevant information from other tokens, so the same word can get different representations in different contexts.",
        "Attention combines information with weights. The weights decide which values influence the result most.",
        "A Transformer layer changes the numerical representations without changing their shape.",
        "Full self-attention computes n² scores for n tokens, so it becomes expensive for long sequences.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: `${SLUG}-q1`,
          question: "What does attention let a Transformer do?",
          options: [
            "Read the text strictly from left to right, one token per step",
            "Obtain relevant information from other tokens to build a contextual representation",
            "Replace tokens with their one-hot encodings",
            "Remove the need for token IDs",
          ],
          correctIndex: 1,
          explanation:
            "Attention exchanges relevant information between tokens, which is how the same word can get different representations in different contexts.",
        },
        {
          id: `${SLUG}-q2`,
          question: "Why can a Transformer be trained with more parallelism than an RNN?",
          options: [
            "It has fewer parameters than an RNN",
            "It ignores word order completely",
            "It can process all token positions in the same pass during training",
            "It only looks at the first and last token",
          ],
          correctIndex: 2,
          explanation:
            "An RNN needs the hidden state from the previous step, so positions are processed one after another. A Transformer handles all positions together during training.",
        },
        {
          id: `${SLUG}-q3`,
          question:
            "An input of shape (1, 4, 8) goes through nn.TransformerEncoderLayer(d_model=8, nhead=2, batch_first=True). What shape does the output have?",
          options: ["(1, 4, 8)", "(1, 8, 4)", "(4, 8)", "(1, 4, 2)"],
          correctIndex: 0,
          explanation:
            "The layer changes the numerical representations but keeps the shape: 1 sequence, 4 tokens, 8 features.",
        },
        {
          id: `${SLUG}-q4`,
          question:
            "Full self-attention over 40 tokens computes 1,600 scores per head, per layer. How many does it compute over 80 tokens?",
          options: ["3,200", "6,400", "12,800", "1,600"],
          correctIndex: 1,
          explanation:
            "The count is n², so doubling the tokens multiplies the scores by four: 80 x 80 = 6,400.",
        },
      ],
    },
  ],
};

/**
 * Lesson content for the Transformers track, keyed by module slug.
 * A lesson with no entry here renders the global "Lesson Content Coming Soon" state.
 */
export const TRANSFORMER_TOPICS: Record<string, { lessons: TransformerLesson[] }> = {
  foundations: { lessons: [whatIsATransformer] },
};
