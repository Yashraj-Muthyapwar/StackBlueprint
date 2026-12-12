// Final assessment for the Transformers "Foundations and prerequisites" module (100 points, pass at 80).
// Every part is auto-graded. Section A: mini-quiz. Section B: predictions plus a multiple choice
// explanation for each. Section C: training loop (order, arithmetic, bug spotting). Section D: interview.

import type { ChoiceQuestion } from "@/lessons/choice-question";

export type { ChoiceQuestion };

export const POINTS = {
  choice: 4,
  predictionValue: 1,
  passScore: 80,
  total: 100,
} as const;

// ---------------------------------------------------------------- Section A

export const SECTION_A: ChoiceQuestion[] = [
  {
    id: "a1",
    prompt: "What does a language model like a GPT do at each generation step?",
    options: [
      "It looks up the full answer in a table and returns it at once.",
      "It predicts a probability distribution for the next token, appends the chosen token, and repeats.",
      "It rewrites the whole prompt in parallel and returns the best version.",
      "It trains itself on the prompt before answering.",
    ],
    correctIndex: 1,
    explanation:
      "A causal language model predicts the next token from the tokens so far. Generation repeats that step with the updated sequence.",
  },
  {
    id: "a2",
    prompt: "Why do RNNs struggle with long sequences compared with Transformers?",
    options: [
      "They cannot read more than ten tokens.",
      "They process tokens one at a time through a hidden state, so early information can fade and training cannot be parallelized across positions.",
      "They do not use any trainable weights.",
      "They can only predict the first token of a sentence.",
    ],
    correctIndex: 1,
    explanation:
      "An RNN passes information step by step through its hidden state, which makes long-range information hard to keep and prevents parallel processing over the sequence.",
  },
  {
    id: "a3",
    prompt:
      "Pretraining typically uses large amounts of unlabeled text, where the next token in the text serves as the target.",
    options: ["True", "False"],
    correctIndex: 0,
    explanation:
      "The targets come from the text itself, so no manual labeling is needed. This is self-supervised learning.",
  },
  {
    id: "a4",
    prompt:
      "A batch has 4 sequences of 10 tokens, and each token has 64 features. Which shape follows the (B, T, C) order?",
    options: ["(10, 4, 64)", "(4, 10, 64)", "(64, 10, 4)", "(4, 64, 10)"],
    correctIndex: 1,
    explanation:
      "B is the batch size (4), T is the sequence length (10) and C is the embedding dimension (64).",
  },
  {
    id: "a5",
    prompt: "Softmax can return a negative probability when one of the raw scores is negative.",
    options: ["True", "False"],
    correctIndex: 1,
    explanation:
      "Softmax exponentiates every score, so each output is between 0 and 1, and all outputs sum to 1, whatever the signs of the inputs.",
  },
];

// ---------------------------------------------------------------- Section B

export const B1_CODE = `x = torch.randn(2, 3, 4)`;

/** B1: shapes (or the element count) of six expressions. `answer` is the normalized expected text. */
export const B1_ROWS = [
  { id: "x0", expression: "x[0].shape", expected: "3,4", display: "(3, 4)" },
  { id: "x01", expression: "x[0, 1].shape", expected: "4", display: "(4,)" },
  { id: "tr", expression: "x.transpose(1, 2).shape", expected: "2,4,3", display: "(2, 4, 3)" },
  { id: "rs", expression: "x.reshape(6, 4).shape", expected: "6,4", display: "(6, 4)" },
  { id: "us", expression: "x.unsqueeze(0).shape", expected: "1,2,3,4", display: "(1, 2, 3, 4)" },
  { id: "nu", expression: "x.numel()", expected: "24", display: "24" },
] as const;

/** Accepts `(3, 4)`, `3, 4`, `[3, 4]` and `torch.Size([3, 4])` as the same answer. */
export const normalizeShape = (text: string) =>
  text
    .toLowerCase()
    .replace(/torch\.size/g, "")
    .replace(/[()[\]\s]/g, "")
    .replace(/,$/, "");

export const B1_EXPLAIN: ChoiceQuestion = {
  id: "b1x",
  points: 4,
  prompt: "Which statement correctly compares x.reshape(6, 4) with x.transpose(1, 2)?",
  options: [
    "Both exchange two axes. They only differ in the name of the function.",
    "reshape() regroups the same 24 values into a new shape, while transpose() exchanges two axes, so values end up in different positions.",
    "transpose() changes the number of elements, while reshape() keeps it.",
    "reshape() exchanges two axes, while transpose() only adds a dimension of size 1.",
  ],
  correctIndex: 1,
  explanation:
    "Reshaping reorganizes the shape without changing the number of elements. Transposing exchanges axes. The two can produce the same shape on some tensors, but the values land in different places.",
};

export const B2_CODE = `A = torch.tensor([[1, 2],
                  [0, 1]])
B = torch.tensor([[1, 0, 2],
                  [3, 1, 0]])

print(A @ B)`;

/** The six values of A @ B, row by row. */
export const B2_EXPECTED: readonly number[] = [7, 2, 2, 3, 1, 0];

export const B2_EXPLAIN: ChoiceQuestion = {
  id: "b2x",
  points: 4,
  prompt: "What is the shape of A @ B, and why is the multiplication valid?",
  options: [
    "(2, 3). The inner dimensions are both 2, and the result takes the outer dimensions.",
    "(2, 2). The result always has the shape of the first matrix.",
    "(3, 2). The result takes the shape of the second matrix, transposed.",
    "It is invalid, because the two matrices do not have the same shape.",
  ],
  correctIndex: 0,
  explanation:
    "For (m, n) @ (n, p) the inner dimensions must match and the result is (m, p). Here (2, 2) @ (2, 3) gives (2, 3).",
};

// ---------------------------------------------------------------- Section C

/** C1: the five operations of a training step, in the order used in this module's training loop. */
export const C1_STEPS = [
  { id: "step", code: "optimizer.step()", position: 5 },
  { id: "forward", code: "logits = model(inputs)", position: 2 },
  { id: "zero", code: "optimizer.zero_grad()", position: 1 },
  { id: "backward", code: "loss.backward()", position: 4 },
  { id: "loss", code: "loss = criterion(logits, targets)", position: 3 },
] as const;

export const C2_SETUP = {
  x: 2,
  w: 1,
  y: 10,
  lr: 0.05,
} as const;

/** C2: one gradient descent step for ŷ = w x with squared error. */
export const C2_FIELDS = [
  { id: "pred", label: "Prediction ŷ", expected: 2 },
  { id: "loss", label: "Loss L = (ŷ − y)²", expected: 64 },
  { id: "grad", label: "Gradient ∂L/∂w", expected: -32 },
  { id: "w", label: "New weight w", expected: 2.6 },
] as const;

export const C3_CODE = `for inputs, targets in loader:
    logits = model(inputs)
    probs = torch.softmax(logits, dim=-1)
    loss = criterion(probs, targets)   # criterion = nn.CrossEntropyLoss()
    loss.backward()
    optimizer.step()`;

export const SECTION_C_CHOICE: ChoiceQuestion[] = [
  {
    id: "c3a",
    points: 5,
    prompt:
      "The loop above runs without an error but trains poorly. Which pair of problems does it have?",
    code: C3_CODE,
    options: [
      "It applies softmax before CrossEntropyLoss, which expects raw logits, and it never calls optimizer.zero_grad(), so gradients accumulate.",
      "It calls loss.backward() after optimizer.step(), and it uses too many epochs.",
      "It uses a DataLoader, and it passes the targets as integers.",
      "It calls model(inputs) before the loss, and it uses argmax on the logits.",
    ],
    correctIndex: 0,
    explanation:
      "CrossEntropyLoss applies its own normalization and needs raw logits. Without optimizer.zero_grad(), the gradients from earlier batches accumulate into the new ones.",
  },
  {
    id: "c3b",
    points: 4,
    prompt:
      "A teammate evaluates the trained model with model.eval() only, then calls model(X) outside torch.no_grad(). What is true?",
    options: [
      "Layers use evaluation behavior, and gradient tracking is also disabled automatically.",
      "Layers use evaluation behavior, but PyTorch still tracks gradients and uses extra memory.",
      "The model returns different weights, because eval() resets the parameters.",
      "The call fails, because eval() blocks forward passes.",
    ],
    correctIndex: 1,
    explanation:
      "model.eval() does not automatically disable gradient calculations. torch.no_grad() disables gradient tracking.",
  },
];

// ---------------------------------------------------------------- Section D

export const D2_CODE = `X = torch.randn(3, 4)
W = torch.randn(6, 4)

Y = X @ W   # RuntimeError`;

/** Four questions, 5 points each, 20 points total. */
export const SECTION_D: ChoiceQuestion[] = [
  {
    id: "d1a",
    points: 5,
    prompt:
      "D1 Fundamentals. Which statement correctly matches each operation to its role in attention?",
    options: [
      "Softmax creates the Query, Key and Value vectors, dot products normalize the scores, and matrix multiplication calculates relevance.",
      "Matrix multiplication transforms token representations, dot products calculate relevance scores, and softmax turns scores into attention weights.",
      "Dot products transform token representations, softmax calculates relevance scores, and matrix multiplication turns scores into probabilities.",
      "All three operations do the same job and can be swapped freely.",
    ],
    correctIndex: 1,
    explanation:
      "Matrix multiplication creates new representations, dot products compare vectors, and softmax converts the scores into normalized weights.",
  },
  {
    id: "d1b",
    points: 5,
    prompt:
      "D1 Fundamentals. A model has a batch size of 2, a sequence length of 3, an embedding dimension of 4 and a vocabulary of 1,000 tokens. What are the output logits?",
    options: [
      "Shape (2, 3, 4): one embedding per token position.",
      "Shape (2, 3, 1000): one raw score for every vocabulary token at every position.",
      "Shape (2, 1000): one score per sequence.",
      "Shape (3, 1000): one score per position, shared by the whole batch.",
    ],
    correctIndex: 1,
    explanation:
      "The last dimension changes from the embedding dimension to the vocabulary size at the output layer, so each position gets 1,000 raw scores.",
  },
  {
    id: "d2a",
    points: 5,
    prompt: "D2 Debugging. Why does this code raise a RuntimeError?",
    code: D2_CODE,
    options: [
      "X @ W needs the inner dimensions to match, and here they are 4 and 6.",
      "Matrix multiplication only works on square matrices.",
      "torch.randn cannot create a matrix with 6 rows.",
      "The result would have too many elements.",
    ],
    correctIndex: 0,
    explanation:
      "For (m, n) @ (n, p) the inner dimensions must match. X is (3, 4) and W is (6, 4), so the inner dimensions are 4 and 6.",
  },
  {
    id: "d2b",
    points: 5,
    prompt:
      "D2 Debugging. Which change gives Y the shape (3, 6) and keeps the meaning of the weights?",
    code: D2_CODE,
    options: [
      "Use X * W, which multiplies corresponding elements.",
      "Use X @ W.reshape(4, 6), which only needs the element count to match.",
      "Use X @ W.T, so the shapes are (3, 4) and (4, 6).",
      "Use X.unsqueeze(0) @ W, which adds a batch dimension.",
    ],
    correctIndex: 2,
    explanation:
      "Transposing W exchanges its axes, so the inner dimensions match. reshape(4, 6) would run, but it regroups the values and scrambles which weight belongs to which feature.",
  },
];
