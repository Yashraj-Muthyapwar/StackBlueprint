import type { Section } from "@/lessons/types";

export type TransformerVisualId =
  | "ai-nesting"
  | "prompting-modes"
  | "rnn-vs-transformer"
  | "attention-he"
  | "transformer-pipeline"
  | "transformer-types"
  | "next-token";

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
  subtitle: "Understand LLMs, Transformers, the problem they solve, and their basic internal operation.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: What is a Large Language Model (LLM)?",
      body: [
        "A **Large Language Model** is a neural network trained on large amounts of text data to learn language patterns and perform language-related tasks.",
        "Examples include GPT, Llama and Qwen.",
        "The word **large** refers primarily to the number of parameters in the model.",
        "A **parameter** is a numerical value that the model adjusts during training to improve its predictions.",
      ],
    },
    {
      kind: "visual",
      id: "ai-nesting",
      caption: "Where Transformers and LLMs sit inside AI",
    },
    {
      kind: "prose",
      heading: "What is a Transformer?",
      body: [
        "A **Transformer** is a neural network architecture that uses attention mechanisms to learn relationships between elements in a sequence.",
        "Researchers introduced the Transformer architecture in the 2017 paper Attention Is All You Need. Its original purpose was machine translation.",
        "Many modern LLMs use this architecture.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Important",
      body: "A Transformer is an architecture. An LLM is a language model. Not all Transformers are LLMs, and not all LLMs use Transformers.",
    },
    {
      kind: "prose",
      body: [
        "A GPT-style LLM can complete text, follow an instruction, or follow examples placed in its input.",
      ],
    },
    {
      kind: "visual",
      id: "prompting-modes",
      caption: "Text completion, zero-shot and few-shot prompts",
    },
    {
      kind: "prose",
      heading: "2. WHY: Why do Transformers exist?",
      body: [
        "Before Transformers, developers commonly used Recurrent Neural Networks (RNNs) and Long Short-Term Memory networks (LSTMs) to process sequence data.",
        "These architectures have three important limitations:",
      ],
    },
    {
      kind: "list",
      items: [
        "Sequential processing restricts training parallelism.",
        "Long-distance relationships can be difficult to learn.",
        "Information must pass through multiple recurrent steps.",
      ],
    },
    {
      kind: "prose",
      body: [
        "Transformers address these limitations with a mechanism called **attention**.",
        "Attention enables a token to interact directly with other permitted tokens in the sequence.",
        "This design enables Transformers to process many token positions in parallel during training.",
      ],
    },
    {
      kind: "visual",
      id: "rnn-vs-transformer",
      caption: "Sequential flow in an RNN versus direct flow in a Transformer",
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Understand attention",
      body: [
        "Consider this sentence:",
        "**Thor dropped his hammer because he was tired.**",
        "To interpret the word **he**, the model must identify the relevant context.",
        "An attention mechanism can assign more importance to \"Thor\" than to \"hammer\" when processing \"he.\"",
        "The model learns these contextual relationships during training.",
      ],
    },
    {
      kind: "visual",
      id: "attention-he",
      caption: "Attention from the word he to every token",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Mental model",
      body: "Attention helps a model determine which information is relevant to the token it processes.",
    },
    {
      kind: "prose",
      heading: "4. HOW: How does a Transformer-based LLM work?",
      body: ["A GPT-style language model processes text through the following stages."],
    },
    {
      kind: "table",
      caption: "The stages of a GPT-style model",
      headers: ["Component", "Function"],
      rows: [
        ["Tokenizer", "Divides text into tokens and assigns numerical IDs."],
        ["Embedding layer", "Converts token IDs into numerical vectors."],
        ["Positional information", "Provides information about token order."],
        ["Attention", "Learns contextual relationships between tokens."],
        ["Feed-forward network", "Transforms token representations."],
        ["Output layer", "Calculates scores for possible next tokens."],
        ["Softmax", "Converts scores into probabilities."],
      ],
    },
    {
      kind: "visual",
      id: "transformer-pipeline",
      caption: "Following \"I love learning\" through the stages",
    },
    {
      kind: "prose",
      body: [
        "After the model selects a token, it adds that token to the input sequence. It then repeats the process.",
        "This is called **autoregressive generation**.",
      ],
    },
    {
      kind: "prose",
      heading: "Types of Transformers",
      body: [],
    },
    {
      kind: "visual",
      id: "transformer-types",
      caption: "Encoder-only, decoder-only and encoder-decoder Transformers",
    },
    {
      kind: "prose",
      body: ["Our primary project will use a **decoder-only Transformer**, similar to GPT."],
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: Next-token prediction",
      body: [
        "Suppose an LLM receives the following input:",
        "**I love learning**",
        "The model calculates probabilities for possible next tokens.",
      ],
    },
    {
      kind: "table",
      caption: "Hypothetical probability distribution",
      headers: ["Token", "Probability"],
      rows: [
        ["AI", "45%"],
        ["Python", "30%"],
        ["Math", "15%"],
        ["Science", "8%"],
        ["Cooking", "2%"],
      ],
    },
    {
      kind: "prose",
      body: ["### Python implementation"],
    },
    {
      kind: "interactive-code",
      caption: "Greedy decoding over a hypothetical distribution",
      code: `probabilities = {
    "AI": 0.45,
    "Python": 0.30,
    "Math": 0.15,
    "Science": 0.08,
    "Cooking": 0.02,
}

next_token = max(probabilities, key=probabilities.get)

print(next_token)`,
    },
    { kind: "code", language: "text", caption: "Output", code: "AI" },
    {
      kind: "prose",
      body: [
        "The program selects the token with the highest probability. This method is called **greedy decoding**.",
        "The updated sequence becomes:",
        "**I love learning AI**",
        "The model can then predict the next token.",
      ],
    },
    {
      kind: "visual",
      id: "next-token",
      caption: "Choosing a token and extending the sequence",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Token selection only",
      body: "This example demonstrates token selection only. A real Transformer calculates these probabilities through trained neural network layers.",
    },
    {
      kind: "prose",
      heading: "6. TRADE-OFFS",
      body: [],
    },
    {
      kind: "table",
      caption: "Advantages and limitations",
      headers: ["Advantages", "Limitations"],
      rows: [
        ["Captures long-distance relationships", "Standard full attention is computationally expensive."],
        ["Supports parallel processing during training", "Can require significant memory."],
        ["Scales to large models", "Large-scale training requires extensive resources."],
        ["Learns contextual representations", "Can generate incorrect information."],
        ["Supports multiple language tasks", "Autoregressive generation is sequential."],
      ],
    },
    {
      kind: "takeaways",
      items: [
        "**LLM**: A large neural language model.",
        "**Transformer**: A neural network architecture.",
        "**Parameter**: A numerical value adjusted during training.",
        "**Token**: A unit of text processed by the model.",
        "**Attention**: A mechanism that combines relevant contextual information.",
        "**Autoregressive generation**: Generates new tokens based on preceding tokens.",
        "**Core mental model**: A GPT-style LLM uses the Transformer architecture to process contextual information and predict the next token in a sequence.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: `${SLUG}-q1`,
          question: "Which statement is correct?",
          options: [
            "A Transformer is a language model and an LLM is an architecture",
            "A Transformer is an architecture and an LLM is a language model",
            "Every LLM uses a Transformer, and every Transformer is an LLM",
            "Transformers can only be used for translation",
          ],
          correctIndex: 1,
          explanation:
            "A Transformer is an architecture. An LLM is a language model. Not all Transformers are LLMs, and not all LLMs use Transformers.",
        },
        {
          id: `${SLUG}-q2`,
          question: "Why can a Transformer be trained with more parallelism than an RNN?",
          options: [
            "It has fewer parameters than an RNN",
            "Attention lets many token positions be processed in parallel during training",
            "It ignores the order of tokens completely",
            "It only reads the first and last token",
          ],
          correctIndex: 1,
          explanation:
            "An RNN needs the hidden state from the previous step, so positions run one after another. Attention lets a token interact directly with other permitted tokens, so many positions are processed together during training.",
        },
        {
          id: `${SLUG}-q3`,
          question:
            "In \"Thor dropped his hammer because he was tired\", what should attention do when processing \"he\"?",
          options: [
            "Give equal importance to every token",
            "Ignore every other token",
            "Give more importance to the relevant context, such as \"Thor\"",
            "Replace \"he\" with \"hammer\"",
          ],
          correctIndex: 2,
          explanation:
            "Attention helps the model decide which information is relevant to the token it processes. The model learns these relationships during training.",
        },
        {
          id: `${SLUG}-q4`,
          question:
            "A model's probabilities for the next token are AI 45%, Python 30%, Math 15%, Science 8%, Cooking 2%. Greedy decoding selects which token?",
          options: ["Cooking", "Python", "AI", "Math"],
          correctIndex: 2,
          explanation:
            "Greedy decoding selects the token with the highest probability, which is AI. The token is then added to the sequence and the process repeats.",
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
