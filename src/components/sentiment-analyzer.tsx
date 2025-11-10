"use client";

import React, { useState } from "react";
import {
  ThumbsUp,
  ThumbsDown,
  Minus,
  MessageSquare,
  Upload,
  Download,
  Sparkles,
  AlertCircle,
  Search,
  FileText,
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type EmotionType = "joy" | "anger" | "sadness" | "fear" | "surprise";
type SentimentType = "positive" | "negative" | "neutral";

interface Emotions {
  joy: number;
  anger: number;
  sadness: number;
  fear: number;
  surprise: number;
}

interface AnalysisResult {
  sentiment: SentimentType;
  confidence: number;
  score: number;
  positiveCount: number;
  negativeCount: number;
  wordCount: number;
  subjectivity: number;
  emotions: Emotions;
  dominantEmotion: EmotionType | "neutral";
}

interface HistoryEntry extends AnalysisResult {
  id: number;
  text: string;
  timestamp: string;
}

const SentimentAnalyzer = () => {
  const [review, setReview] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeTab, setActiveTab] = useState("single");
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeSentiment = (text: string): AnalysisResult => {
    const positiveWords = [
      "excellent",
      "amazing",
      "great",
      "wonderful",
      "fantastic",
      "love",
      "perfect",
      "best",
      "awesome",
      "good",
      "nice",
      "happy",
      "satisfied",
      "recommend",
      "quality",
      "fast",
      "helpful",
      "beautiful",
      "impressed",
      "outstanding",
    ];
    const negativeWords = [
      "bad",
      "terrible",
      "horrible",
      "worst",
      "awful",
      "poor",
      "disappointed",
      "waste",
      "useless",
      "broken",
      "defective",
      "hate",
      "refund",
      "angry",
      "frustrated",
      "slow",
      "rude",
      "cheap",
      "fake",
      "scam",
    ];
    const emotionWords: Record<EmotionType, string[]> = {
      joy: ["happy", "joyful", "delighted", "cheerful", "pleased", "excited"],
      anger: ["angry", "furious", "mad", "annoyed", "irritated", "frustrated"],
      sadness: ["sad", "disappointed", "unhappy", "miserable"],
      fear: ["worried", "concerned", "anxious", "nervous"],
      surprise: ["surprised", "amazed", "astonished", "shocked"],
    };

    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/).filter((w: string) => w.length > 0);
    let score = 0;
    let positiveCount = 0;
    let negativeCount = 0;
    const emotions: Emotions = {
      joy: 0,
      anger: 0,
      sadness: 0,
      fear: 0,
      surprise: 0,
    };

    words.forEach((word: string) => {
      const cleanWord = word.replace(/[^a-z]/g, "");
      if (positiveWords.includes(cleanWord)) {
        positiveCount++;
        score += 1;
      }
      if (negativeWords.includes(cleanWord)) {
        negativeCount++;
        score -= 1;
      }
      (Object.keys(emotionWords) as EmotionType[]).forEach(
        (emotion: EmotionType) => {
          if (emotionWords[emotion].includes(cleanWord)) {
            emotions[emotion]++;
          }
        }
      );
    });

    const maxScore = words.length * 0.4;
    const normalizedScore = Math.max(-1, Math.min(1, score / (maxScore || 1)));
    const opinionWords = positiveCount + negativeCount;
    const subjectivity = Math.min(1, opinionWords / (words.length * 0.3));

    let sentiment: SentimentType;
    let confidence: number;
    if (normalizedScore > 0.15) {
      sentiment = "positive";
      confidence = Math.min(98, 65 + normalizedScore * 33);
    } else if (normalizedScore < -0.15) {
      sentiment = "negative";
      confidence = Math.min(98, 65 + Math.abs(normalizedScore) * 33);
    } else {
      sentiment = "neutral";
      confidence = 70;
    }

    const dominantEmotion = (Object.keys(emotions) as EmotionType[]).reduce(
      (a, b) => (emotions[a] > emotions[b] ? a : b)
    );

    return {
      sentiment,
      confidence: Math.round(confidence),
      score: normalizedScore,
      positiveCount,
      negativeCount,
      wordCount: words.length,
      subjectivity,
      emotions,
      dominantEmotion:
        emotions[dominantEmotion] > 0 ? dominantEmotion : "neutral",
    };
  };

  const handleAnalyze = () => {
    if (!review.trim()) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      const analysis = analyzeSentiment(review);
      setResult(analysis);
      const newEntry = {
        id: Date.now(),
        text: review,
        ...analysis,
        timestamp: new Date().toLocaleString(),
      };
      setHistory([newEntry, ...history]);
      setIsAnalyzing(false);
    }, 500);
  };

  const handleBulkAnalyze = () => {
    if (!bulkText.trim()) return;
    setIsAnalyzing(true);
    const reviews = bulkText.split("\n").filter((r) => r.trim().length > 0);
    setTimeout(() => {
      const newEntries = reviews.map((r, idx) => ({
        id: Date.now() + idx,
        text: r,
        ...analyzeSentiment(r),
        timestamp: new Date().toLocaleString(),
      }));
      setHistory([...newEntries, ...history]);
      setBulkText("");
      setActiveTab("analytics");
      setIsAnalyzing(false);
    }, 800);
  };

  const getSentimentColor = (sentiment: SentimentType): string => {
    if (sentiment === "positive") return "text-green-600";
    if (sentiment === "negative") return "text-red-600";
    return "text-gray-600";
  };

  const getSentimentBg = (sentiment: SentimentType): string => {
    if (sentiment === "positive") return "bg-green-50 border-green-200";
    if (sentiment === "negative") return "bg-red-50 border-red-200";
    return "bg-gray-50 border-gray-200";
  };

  const getSentimentIcon = (sentiment: SentimentType) => {
    if (sentiment === "positive") return <ThumbsUp className="w-6 h-6" />;
    if (sentiment === "negative") return <ThumbsDown className="w-6 h-6" />;
    return <Minus className="w-6 h-6" />;
  };

  const getEmotionEmoji = (emotion: EmotionType | "neutral"): string => {
    const emojis: Record<EmotionType | "neutral", string> = {
      joy: "😊",
      anger: "😠",
      sadness: "😢",
      fear: "😰",
      surprise: "😲",
      neutral: "😐",
    };
    return emojis[emotion] || "😐";
  };

  const filteredHistory = history.filter((item) => {
    const matchesFilter = filterType === "all" || item.sentiment === filterType;
    const matchesSearch = item.text
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getAnalytics = () => {
    if (history.length === 0) return null;
    const positive = history.filter((h) => h.sentiment === "positive").length;
    const negative = history.filter((h) => h.sentiment === "negative").length;
    const neutral = history.filter((h) => h.sentiment === "neutral").length;
    const avgScore =
      history.reduce((sum, h) => sum + h.score, 0) / history.length;
    const avgConfidence =
      history.reduce((sum, h) => sum + h.confidence, 0) / history.length;
    const emotionDist: Emotions = {
      joy: 0,
      anger: 0,
      sadness: 0,
      fear: 0,
      surprise: 0,
    };
    history.forEach((h) => {
      (Object.keys(h.emotions) as EmotionType[]).forEach((e: EmotionType) => {
        emotionDist[e] += h.emotions[e];
      });
    });
    return {
      positive,
      negative,
      neutral,
      avgScore,
      avgConfidence,
      emotionDist,
      total: history.length,
    };
  };

  const analytics = getAnalytics();
  const COLORS = ["#10b981", "#ef4444", "#6b7280"];

  const exportData = () => {
    const csvContent = [
      ["Timestamp", "Review", "Sentiment", "Confidence", "Score"].join(","),
      ...history.map((h) =>
        [
          h.timestamp,
          h.text.replace(/,/g, " "),
          h.sentiment,
          h.confidence,
          h.score.toFixed(3),
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sentiment-analysis.csv";
    a.click();
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Sparkles className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold bg-linear-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Advanced AI Sentiment Analyzer
            </h1>
          </div>
          <p className="text-gray-600">
            Multi-dimensional sentiment analysis with emotion detection
          </p>
        </div>

        <div className="flex gap-2 mb-6 bg-white rounded-lg p-1 shadow-md">
          {["single", "bulk", "analytics", "history"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 rounded-md font-semibold transition-all capitalize ${
                activeTab === tab
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "single" && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
                Single Review Analysis
              </h2>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Enter customer review..."
                className="w-full h-48 p-4 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none resize-none"
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-linear-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  {isAnalyzing ? "Analyzing..." : "Analyze"}
                </button>
                <button
                  onClick={() => {
                    setReview("");
                    setResult(null);
                  }}
                  className="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg"
                >
                  Clear
                </button>
              </div>

              {result && (
                <div className="mt-6 space-y-4">
                  <div
                    className={`p-6 rounded-xl border-2 ${getSentimentBg(
                      result.sentiment
                    )}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={getSentimentColor(result.sentiment)}>
                          {getSentimentIcon(result.sentiment)}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold capitalize">
                            {result.sentiment}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Confidence: {result.confidence}%
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold">
                          {result.score > 0 ? "+" : ""}
                          {result.score.toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-600">Score</div>
                      </div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-4">
                      <div
                        className={`h-full ${
                          result.sentiment === "positive"
                            ? "bg-green-500"
                            : result.sentiment === "negative"
                            ? "bg-red-500"
                            : "bg-gray-500"
                        }`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-white bg-opacity-70 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-green-600">
                          {result.positiveCount}
                        </div>
                        <div className="text-xs">Positive</div>
                      </div>
                      <div className="bg-white bg-opacity-70 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-red-600">
                          {result.negativeCount}
                        </div>
                        <div className="text-xs">Negative</div>
                      </div>
                      <div className="bg-white bg-opacity-70 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold">
                          {result.wordCount}
                        </div>
                        <div className="text-xs">Words</div>
                      </div>
                      <div className="bg-white bg-opacity-70 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-purple-600">
                          {Math.round(result.subjectivity * 100)}%
                        </div>
                        <div className="text-xs">Subjective</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <span className="text-2xl">
                        {getEmotionEmoji(result.dominantEmotion)}
                      </span>
                      Emotion: {result.dominantEmotion}
                    </h4>
                    <div className="grid grid-cols-5 gap-2">
                      {(Object.keys(result.emotions) as EmotionType[]).map(
                        (emotion: EmotionType) => (
                          <div key={emotion} className="text-center">
                            <div className="text-2xl mb-1">
                              {getEmotionEmoji(emotion)}
                            </div>
                            <div className="text-xs font-semibold capitalize">
                              {emotion}
                            </div>
                            <div className="text-lg font-bold text-indigo-600">
                              {result.emotions[emotion]}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-indigo-600" />
                  Features
                </h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Sentiment scoring</li>
                  <li>✓ Emotion detection</li>
                  <li>✓ Confidence scores</li>
                  <li>✓ Bulk processing</li>
                  <li>✓ Data export</li>
                </ul>
              </div>
              {analytics && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Stats</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Total</span>
                      <span className="font-bold text-indigo-600">
                        {analytics.total}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Avg Confidence</span>
                      <span className="font-bold">
                        {analytics.avgConfidence.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "bulk" && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-600" />
              Bulk Analysis
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Enter multiple reviews (one per line)
            </p>
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Review 1&#10;Review 2&#10;Review 3..."
              className="w-full h-96 p-4 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none resize-none font-mono text-sm"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleBulkAnalyze}
                disabled={isAnalyzing}
                className="flex-1 bg-linear-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
                {isAnalyzing ? "Processing..." : "Analyze All"}
              </button>
              <button
                onClick={() => setBulkText("")}
                className="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {activeTab === "analytics" && analytics && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">
                Sentiment Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Positive", value: analytics.positive },
                      { name: "Negative", value: analytics.negative },
                      { name: "Neutral", value: analytics.neutral },
                    ]}
                    cx="50%"
                    cy="50%"
                    label
                    outerRadius={80}
                    dataKey="value"
                  >
                    {[0, 1, 2].map((entry, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {analytics.positive}
                  </div>
                  <div className="text-xs">Positive</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {analytics.negative}
                  </div>
                  <div className="text-xs">Negative</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">
                    {analytics.neutral}
                  </div>
                  <div className="text-xs">Neutral</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Emotion Analysis</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={(
                    Object.keys(analytics.emotionDist) as EmotionType[]
                  ).map((e: EmotionType) => ({
                    name: e,
                    count: analytics.emotionDist[e],
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
              <h3 className="text-lg font-semibold mb-4">Key Metrics</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-indigo-50 rounded-lg">
                  <div className="text-sm text-gray-600">Avg Score</div>
                  <div className="text-3xl font-bold text-indigo-600">
                    {analytics.avgScore.toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="text-sm text-gray-600">Confidence</div>
                  <div className="text-3xl font-bold text-purple-600">
                    {analytics.avgConfidence.toFixed(1)}%
                  </div>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600">Total</div>
                  <div className="text-3xl font-bold text-blue-600">
                    {analytics.total}
                  </div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600">Positive Rate</div>
                  <div className="text-3xl font-bold text-green-600">
                    {Math.round((analytics.positive / analytics.total) * 100)}%
                  </div>
                </div>
              </div>
              <button
                onClick={exportData}
                className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Export to CSV
              </button>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Filter
                  </label>
                  <div className="flex gap-2">
                    {["all", "positive", "negative", "neutral"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilterType(f)}
                        className={`px-4 py-2 rounded-lg font-medium capitalize ${
                          filterType === f
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-100"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search..."
                      className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {filteredHistory.length === 0 ? (
                <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No reviews found</p>
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow-lg p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={getSentimentColor(item.sentiment)}>
                          {getSentimentIcon(item.sentiment)}
                        </div>
                        <div>
                          <span
                            className={`text-lg font-bold capitalize ${getSentimentColor(
                              item.sentiment
                            )}`}
                          >
                            {item.sentiment}
                          </span>
                          <div className="text-xs text-gray-500">
                            {item.timestamp}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">
                          {item.confidence}%
                        </div>
                        <div className="text-xs text-gray-500">Confidence</div>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">{item.text}</p>
                    <div className="grid grid-cols-5 gap-3 text-center text-sm">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="font-bold">{item.score.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">Score</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-2">
                        <div className="font-bold text-green-600">
                          {item.positiveCount}
                        </div>
                        <div className="text-xs text-gray-500">Positive</div>
                      </div>
                      <div className="bg-red-50 rounded-lg p-2">
                        <div className="font-bold text-red-600">
                          {item.negativeCount}
                        </div>
                        <div className="text-xs text-gray-500">Negative</div>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-2">
                        <div className="font-bold text-purple-600">
                          {Math.round(item.subjectivity * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Subjective</div>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-2">
                        <div className="text-xl">
                          {getEmotionEmoji(item.dominantEmotion)}
                        </div>
                        <div className="text-xs text-gray-500 capitalize">
                          {item.dominantEmotion}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SentimentAnalyzer;
