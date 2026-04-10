import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import SigningPage from './components/SigningPage';
import PDFMerger from './tools/PDFMerger';
import PDFSplitter from './tools/PDFSplitter';
import ImageToPDF from './tools/ImageToPDF';
import PDFToImage from './tools/PDFToImage';
import WatermarkTool from './tools/WatermarkTool';
import PDFCompressor from './tools/PDFCompressor';
import PageRotator from './tools/PageRotator';
import TextExtractor from './tools/TextExtractor';
import MarkdownEditor from './tools/MarkdownEditor';
import QRCodeGenerator from './tools/QRCodeGenerator';
import WordCounter from './tools/WordCounter';
import ImageCompressor from './tools/ImageCompressor';
import CsvToJson from './tools/CsvToJson';
import DiffChecker from './tools/DiffChecker';
import JsonFormatter from './tools/JsonFormatter';
import Base64Tool from './tools/Base64Tool';
import HashGenerator from './tools/HashGenerator';
import RegexTester from './tools/RegexTester';
import LoremIpsumGenerator from './tools/LoremIpsumGenerator';
import PasswordGenerator from './tools/PasswordGenerator';
import ColorConverter from './tools/ColorConverter';
import AgeCalculator from './tools/AgeCalculator';
import BmiCalculator from './tools/BmiCalculator';
import LoanCalculator from './tools/LoanCalculator';
import PercentageCalculator from './tools/PercentageCalculator';
import UnitConverter from './tools/UnitConverter';
import CaseConverter from './tools/CaseConverter';
import TextToSpeech from './tools/TextToSpeech';
import CitationGenerator from './tools/CitationGenerator';
import MetaTagGenerator from './tools/MetaTagGenerator';
import RobotsTxtGenerator from './tools/RobotsTxtGenerator';
import KeywordDensityChecker from './tools/KeywordDensityChecker';
import OpenGraphPreview from './tools/OpenGraphPreview';
import UuidGenerator from './tools/UuidGenerator';
import JwtDecoder from './tools/JwtDecoder';
import UrlEncoderDecoder from './tools/UrlEncoderDecoder';
// New Developer Tools
import JsonYamlConverter from './tools/JsonYamlConverter';
import SqlFormatter from './tools/SqlFormatter';
import HtmlBeautifier from './tools/HtmlBeautifier';
import CronBuilder from './tools/CronBuilder';
import EpochConverter from './tools/EpochConverter';
import XmlJsonConverter from './tools/XmlJsonConverter';
import ChmodCalculator from './tools/ChmodCalculator';
import NumberBaseConverter from './tools/NumberBaseConverter';
import JsonToTypescript from './tools/JsonToTypescript';
// CSS & Design Tools
import GradientGenerator from './tools/GradientGenerator';
import BoxShadowGenerator from './tools/BoxShadowGenerator';
import FlexboxPlayground from './tools/FlexboxPlayground';
import ColorPaletteGenerator from './tools/ColorPaletteGenerator';
import FaviconGenerator from './tools/FaviconGenerator';
import CssGridGenerator from './tools/CssGridGenerator';
import PostMaker from './tools/PostMaker';
import PostMakerPro from './tools/PostMakerPro';
import SlideStudio from './tools/SlideStudio';
// Image Tools
import ImageCropper from './tools/ImageCropper';
import ImageFormatConverter from './tools/ImageFormatConverter';
import PlaceholderImageGenerator from './tools/PlaceholderImageGenerator';
import SvgOptimizer from './tools/SvgOptimizer';
import BgRemover from './tools/BgRemover';
// Encryption & Security
import AesEncryptDecrypt from './tools/AesEncryptDecrypt';
import MorseCodeTranslator from './tools/MorseCodeTranslator';
import CaesarCipher from './tools/CaesarCipher';
// Productivity Tools
import PomodoroTimer from './tools/PomodoroTimer';
import Whiteboard from './tools/Whiteboard';
import KanbanBoard from './tools/KanbanBoard';
import InvoiceGenerator from './tools/InvoiceGenerator';
import ResumeBuilder from './tools/ResumeBuilder';
// Math & Data Tools
import StatisticsCalculator from './tools/StatisticsCalculator';
import ChartMaker from './tools/ChartMaker';
import JsonToCsv from './tools/JsonToCsv';
// Legal & Business Tools
import PrivacyPolicyGenerator from './tools/PrivacyPolicyGenerator';
import TermsOfServiceGenerator from './tools/TermsOfServiceGenerator';
import EmojiPicker from './tools/EmojiPicker';
import YouTubeStats from './tools/YouTubeStats';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          {/* PDF Tools */}
          <Route path="/sign" element={<SigningPage />} />
          <Route path="/merge" element={<PDFMerger />} />
          <Route path="/split" element={<PDFSplitter />} />
          <Route path="/compress" element={<PDFCompressor />} />
          <Route path="/rotate" element={<PageRotator />} />
          <Route path="/watermark" element={<WatermarkTool />} />
          <Route path="/extract-text" element={<TextExtractor />} />
          {/* Convert Tools */}
          <Route path="/image-to-pdf" element={<ImageToPDF />} />
          <Route path="/pdf-to-image" element={<PDFToImage />} />
          <Route path="/image-compress" element={<ImageCompressor />} />
          <Route path="/csv-to-json" element={<CsvToJson />} />
          {/* Text Tools */}
          <Route path="/word-counter" element={<WordCounter />} />
          <Route path="/markdown" element={<MarkdownEditor />} />
          <Route path="/diff" element={<DiffChecker />} />
          {/* Developer Tools */}
          <Route path="/json-formatter" element={<JsonFormatter />} />
          <Route path="/base64" element={<Base64Tool />} />
          <Route path="/hash" element={<HashGenerator />} />
          <Route path="/regex" element={<RegexTester />} />
          {/* Generator Tools */}
          <Route path="/qr-code" element={<QRCodeGenerator />} />
          <Route path="/password" element={<PasswordGenerator />} />
          <Route path="/color" element={<ColorConverter />} />
          <Route path="/lorem-ipsum" element={<LoremIpsumGenerator />} />
          <Route path="/uuid" element={<UuidGenerator />} />
          <Route path="/citation" element={<CitationGenerator />} />
          {/* SEO & Website Tools */}
          <Route path="/meta-tags" element={<MetaTagGenerator />} />
          <Route path="/robots-txt" element={<RobotsTxtGenerator />} />
          <Route path="/keyword-density" element={<KeywordDensityChecker />} />
          <Route path="/og-preview" element={<OpenGraphPreview />} />
          {/* Calculators & Converters */}
          <Route path="/age-calculator" element={<AgeCalculator />} />
          <Route path="/bmi-calculator" element={<BmiCalculator />} />
          <Route path="/loan-calculator" element={<LoanCalculator />} />
          <Route path="/percentage" element={<PercentageCalculator />} />
          <Route path="/unit-converter" element={<UnitConverter />} />
          <Route path="/case-converter" element={<CaseConverter />} />
          <Route path="/text-to-speech" element={<TextToSpeech />} />
          <Route path="/url-encode" element={<UrlEncoderDecoder />} />
          <Route path="/jwt-decoder" element={<JwtDecoder />} />
          {/* New Developer Tools */}
          <Route path="/json-yaml" element={<JsonYamlConverter />} />
          <Route path="/sql-formatter" element={<SqlFormatter />} />
          <Route path="/html-beautifier" element={<HtmlBeautifier />} />
          <Route path="/cron-builder" element={<CronBuilder />} />
          <Route path="/epoch-converter" element={<EpochConverter />} />
          <Route path="/xml-json" element={<XmlJsonConverter />} />
          <Route path="/chmod-calculator" element={<ChmodCalculator />} />
          <Route path="/number-base" element={<NumberBaseConverter />} />
          <Route path="/json-to-typescript" element={<JsonToTypescript />} />
          {/* CSS & Design Tools */}
          <Route path="/gradient-generator" element={<GradientGenerator />} />
          <Route path="/box-shadow" element={<BoxShadowGenerator />} />
          <Route path="/flexbox-playground" element={<FlexboxPlayground />} />
          <Route path="/color-palette" element={<ColorPaletteGenerator />} />
          <Route path="/favicon-generator" element={<FaviconGenerator />} />
          <Route path="/css-grid" element={<CssGridGenerator />} />
          <Route path="/post-maker" element={<PostMaker />} />
          <Route path="/post-maker-pro" element={<PostMakerPro />} />
          <Route path="/slide-studio" element={<SlideStudio />} />
          {/* Image Tools */}
          <Route path="/image-cropper" element={<ImageCropper />} />
          <Route path="/image-format" element={<ImageFormatConverter />} />
          <Route path="/placeholder-image" element={<PlaceholderImageGenerator />} />
          <Route path="/svg-optimizer" element={<SvgOptimizer />} />
          <Route path="/bg-remover" element={<BgRemover />} />
          {/* Encryption & Security */}
          <Route path="/aes-encrypt" element={<AesEncryptDecrypt />} />
          <Route path="/morse-code" element={<MorseCodeTranslator />} />
          <Route path="/caesar-cipher" element={<CaesarCipher />} />
          {/* Productivity Tools */}
          <Route path="/pomodoro" element={<PomodoroTimer />} />
          <Route path="/whiteboard" element={<Whiteboard />} />
          <Route path="/kanban" element={<KanbanBoard />} />
          <Route path="/invoice" element={<InvoiceGenerator />} />
          <Route path="/resume-builder" element={<ResumeBuilder />} />
          {/* Math & Data Tools */}
          <Route path="/statistics" element={<StatisticsCalculator />} />
          <Route path="/chart-maker" element={<ChartMaker />} />
          <Route path="/json-csv" element={<JsonToCsv />} />
          {/* Legal & Business Tools */}
          <Route path="/privacy-policy" element={<PrivacyPolicyGenerator />} />
          <Route path="/terms-of-service" element={<TermsOfServiceGenerator />} />
          {/* Emoji & Icons */}
          <Route path="/emoji-picker" element={<EmojiPicker />} />
          {/* Social & Analytics */}
          <Route path="/youtube-stats" element={<YouTubeStats />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
