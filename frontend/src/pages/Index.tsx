import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import SpotlightCard from "@/components/SpotlightCard";
import CardSwap, { Card as SwapCard } from "@/components/CardSwap";
import TargetCursor from "@/components/TargetCursor";
import DarkVeil from "@/components/DarkVeil";
import { BookOpen, Trophy, Users, ArrowRight } from "lucide-react";
import { SupportedLanguage, isValidLanguage } from "@/utils/language";

const translations = {
  en: {
    welcome: "Welcome to Study App",
    selectLanguage: "Choose your preferred language to get started",
    sdgBadge: "SDG 4: Quality Education",
    heroTitle: "Master Your Studies with",
    heroHighlight: " Intelligent Learning",
    heroDescription: "A comprehensive platform designed for secondary school students. Experience adaptive learning with AI assistance, track your progress, and achieve academic excellence.",
    getStarted: "Get Started",
    learnMore: "Learn More",
    students: "Students",
    lessons: "Lessons",
    successRate: "Success Rate",
    whyChoose: "Why Choose SparkLearn?",
    whyChooseDesc: "Designed specifically for secondary school students with features that enhance learning effectiveness",
    adaptiveLearning: "Adaptive Learning",
    adaptiveLearningDesc: "AI-powered lessons that adjust to your learning style and pace, ensuring mastery of each concept before progressing.",
    trackProgress: "Track Progress",
    trackProgressDesc: "Monitor your learning journey with detailed analytics, achievements, and performance metrics to stay motivated.",
    aiTutor: "AI Tutor Support",
    aiTutorDesc: "Get instant assistance 24/7 with our intelligent tutor. Ask questions and receive detailed explanations anytime.",
    readyToExcel: "Ready to Excel in Your Studies?",
    joinStudents: "Join thousands of students achieving their academic goals with SparkLearn",
    startLearning: "Start Learning Today"
  },
  ms: {
    welcome: "Selamat Datang ke Aplikasi Belajar",
    selectLanguage: "Pilih bahasa pilihan anda untuk bermula",
    sdgBadge: "SDG 4: Pendidikan Berkualiti",
    heroTitle: "Kuasai Pembelajaran Anda dengan",
    heroHighlight: " Pembelajaran Pintar",
    heroDescription: "Platform komprehensif yang direka untuk pelajar sekolah menengah. Alami pembelajaran adaptif dengan bantuan AI, jejaki kemajuan anda, dan capai kecemerlangan akademik.",
    getStarted: "Mula Sekarang",
    learnMore: "Ketahui Lebih Lanjut",
    students: "Pelajar",
    lessons: "Pelajaran",
    successRate: "Kadar Kejayaan",
    whyChoose: "Mengapa Pilih SparkLearn?",
    whyChooseDesc: "Direka khusus untuk pelajar sekolah menengah dengan ciri-ciri yang meningkatkan keberkesanan pembelajaran",
    adaptiveLearning: "Pembelajaran Adaptif",
    adaptiveLearningDesc: "Pelajaran berkuasa AI yang menyesuaikan dengan gaya dan kadar pembelajaran anda, memastikan penguasaan setiap konsep sebelum meneruskan.",
    trackProgress: "Jejaki Kemajuan",
    trackProgressDesc: "Pantau perjalanan pembelajaran anda dengan analitik terperinci, pencapaian, dan metrik prestasi untuk kekal bermotivasi.",
    aiTutor: "Sokongan Tutor AI",
    aiTutorDesc: "Dapatkan bantuan segera 24/7 dengan tutor pintar kami. Tanya soalan dan terima penjelasan terperinci bila-bila masa.",
    readyToExcel: "Bersedia untuk Cemerlang dalam Pembelajaran?",
    joinStudents: "Sertai ribuan pelajar yang mencapai matlamat akademik mereka dengan SparkLearn",
    startLearning: "Mula Belajar Hari Ini"
  },
  zh: {
    welcome: "欢迎来到学习应用",
    selectLanguage: "选择您的首选语言开始使用",
    sdgBadge: "SDG 4: 优质教育",
    heroTitle: "通过",
    heroHighlight: "智能学习掌握您的学习",
    heroDescription: "专为中学生设计的综合平台。体验AI辅助的自适应学习，跟踪您的进度，实现学业卓越。",
    getStarted: "开始使用",
    learnMore: "了解更多",
    students: "学生",
    lessons: "课程",
    successRate: "成功率",
    whyChoose: "为什么选择 SparkLearn？",
    whyChooseDesc: "专为中学生设计，具有提高学习效果的功能",
    adaptiveLearning: "自适应学习",
    adaptiveLearningDesc: "AI驱动的课程根据您的学习风格和节奏进行调整，确保在进步之前掌握每个概念。",
    trackProgress: "跟踪进度",
    trackProgressDesc: "通过详细的分析、成就和性能指标监控您的学习旅程，保持动力。",
    aiTutor: "AI导师支持",
    aiTutorDesc: "通过我们的智能导师获得24/7即时帮助。随时提问并获得详细解释。",
    readyToExcel: "准备好在学习中取得优异成绩吗？",
    joinStudents: "加入成千上万通过SparkLearn实现学术目标的学生",
    startLearning: "今天开始学习"
  }
};

const Index = () => {
  const navigate = useNavigate();
  const { lang } = useParams<{ lang?: SupportedLanguage }>();
  const [language, setLanguage] = useState<SupportedLanguage | null>(null);

  useEffect(() => {
    if (isValidLanguage(lang)) {
      setLanguage(lang);
    }
  }, [lang]);

  const handleLanguageSelect = (selectedLang: SupportedLanguage) => {
    setLanguage(selectedLang);
    navigate(`/${selectedLang}`);
  };

  const handleGetStarted = () => {
    navigate(language ? `/${language}/dashboard` : "/dashboard");
  };

  if (!language) {
    return <LanguageSelector onSelect={handleLanguageSelect} />;
  }

  const t = translations[language];

  return (
    <div className="min-h-screen bg-black relative">
      {/* DarkVeil Background Effect */}
      <div className="fixed inset-0 z-0">
        <DarkVeil 
          hueShift={200}
          noiseIntensity={0.08}
          scanlineIntensity={0.15}
          speed={0.6}
          scanlineFrequency={0.003}
          warpAmount={0.3}
          resolutionScale={1.0}
        />
      </div>
      
      <TargetCursor 
        spinDuration={2}
        hideDefaultCursor={true}
        parallaxOn={true}
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-black/30 via-gray-900/30 to-black/30 border-b border-white/10 z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(59,130,246,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.1),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="space-y-10">
              <div className="space-y-8">
                <div className="flex justify-center">
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-blue-500/10 text-blue-300 text-base font-medium border border-blue-500/20 backdrop-blur-sm">
                    <BookOpen size={18} />
                    {t.sdgBadge}
                  </div>
                </div>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight text-white">
                  {t.heroTitle}
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{t.heroHighlight}</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 leading-relaxed max-w-3xl mx-auto">
                  {t.heroDescription}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={handleGetStarted} className="cursor-target bg-gradient-to-r from-gray-700/90 to-gray-800/90 hover:from-gray-600/90 hover:to-gray-700/90 text-white border border-gray-600/50 hover:border-gray-500/60 shadow-lg shadow-gray-900/50 px-8 py-4 text-lg transition-all duration-300">
                  {t.getStarted}
                  <ArrowRight size={20} />
                </Button>
                <Button variant="outline" size="lg" className="cursor-target border-white/20 text-white hover:bg-white/10 hover:text-white px-8 py-4 text-lg">
                  {t.learnMore}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 border-t border-white/10 max-w-2xl mx-auto">
                <div className="text-center">
                  <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">10,000+</p>
                  <p className="text-base text-gray-400 mt-2">{t.students}</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">500+</p>
                  <p className="text-base text-gray-400 mt-2">{t.lessons}</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">98%</p>
                  <p className="text-base text-gray-400 mt-2">{t.successRate}</p>
                </div>
              </div>
            </div>


          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 bg-gradient-to-br from-black/30 via-gray-900/30 to-black/30 z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(168,85,247,0.1),transparent_50%)] pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 text-white">{t.whyChoose}</h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              {t.whyChooseDesc}
            </p>
          </div>

        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-center">
          {/* Left side - Text Content */}
          <div className="space-y-8 order-2 lg:order-1">
            <div className="space-y-6">
              <div className="cursor-target flex items-start space-x-4 p-6 rounded-xl hover:bg-white/5 transition-all duration-300 group border border-white/5 hover:border-blue-500/30">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center shrink-0 mt-1 group-hover:shadow-lg group-hover:shadow-blue-500/25 transition-all duration-300">
                  <BookOpen size={24} className="text-blue-400 group-hover:text-blue-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-white group-hover:text-blue-300 transition-colors">{t.adaptiveLearning}</h3>
                  <p className="text-gray-300 leading-relaxed group-hover:text-gray-200 transition-colors">
                    {t.adaptiveLearningDesc}
                  </p>
                </div>
              </div>

              <div className="cursor-target flex items-start space-x-4 p-6 rounded-xl hover:bg-white/5 transition-all duration-300 group border border-white/5 hover:border-green-500/30">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500/20 to-green-600/10 flex items-center justify-center shrink-0 mt-1 group-hover:shadow-lg group-hover:shadow-green-500/25 transition-all duration-300">
                  <Trophy size={24} className="text-green-400 group-hover:text-green-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-white group-hover:text-green-300 transition-colors">{t.trackProgress}</h3>
                  <p className="text-gray-300 leading-relaxed group-hover:text-gray-200 transition-colors">
                    {t.trackProgressDesc}
                  </p>
                </div>
              </div>

              <div className="cursor-target flex items-start space-x-4 p-6 rounded-xl hover:bg-white/5 transition-all duration-300 group border border-white/5 hover:border-purple-500/30">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center shrink-0 mt-1 group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                  <Users size={24} className="text-purple-400 group-hover:text-purple-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-white group-hover:text-purple-300 transition-colors">{t.aiTutor}</h3>
                  <p className="text-gray-300 leading-relaxed group-hover:text-gray-200 transition-colors">
                    {t.aiTutorDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - CardSwap Animation */}
          <div className="relative h-[450px] md:h-[550px] lg:h-[650px] xl:h-[700px] flex items-center justify-center order-1 lg:order-2">
            <CardSwap
              width={450}
              height={300}
              cardDistance={55}
              verticalDistance={75}
              delay={4000}
              pauseOnHover={true}
              skewAmount={3}
              easing="elastic"
            >
              <SwapCard className="cursor-target p-10 bg-gradient-to-br from-black/95 via-gray-900/98 to-black/95 border-2 border-blue-500/40 backdrop-blur-sm hover:border-blue-400/60 transition-all duration-300 shadow-xl shadow-blue-500/20 hover:shadow-2xl hover:shadow-blue-500/30">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500/40 to-blue-600/30 flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <span className="text-2xl font-bold text-blue-300">d/dx</span>
                  </div>
                  <h4 className="font-bold text-white text-lg">Differentiation</h4>
                </div>
                <p className="text-base text-gray-300 leading-relaxed">
                  Master the art of finding rates of change and slopes of curves with advanced calculus techniques
                </p>
              </SwapCard>
              
              <SwapCard className="cursor-target p-10 bg-gradient-to-br from-black/95 via-gray-900/98 to-black/95 border-2 border-green-500/40 backdrop-blur-sm hover:border-green-400/60 transition-all duration-300 shadow-xl shadow-green-500/20 hover:shadow-2xl hover:shadow-green-500/30">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500/40 to-green-600/30 flex items-center justify-center shadow-lg shadow-green-500/30">
                    <span className="text-2xl font-bold text-green-300">∫</span>
                  </div>
                  <h4 className="font-bold text-white text-lg">Integration</h4>
                </div>
                <p className="text-base text-gray-300 leading-relaxed">
                  Explore the power of finding areas under curves and solving complex integral equations
                </p>
              </SwapCard>
              
              <SwapCard className="cursor-target p-10 bg-gradient-to-br from-black/95 via-gray-900/98 to-black/95 border-2 border-purple-500/40 backdrop-blur-sm hover:border-purple-400/60 transition-all duration-300 shadow-xl shadow-purple-500/20 hover:shadow-2xl hover:shadow-purple-500/30">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500/40 to-purple-600/30 flex items-center justify-center shadow-lg shadow-purple-500/30">
                    <span className="text-2xl font-bold text-purple-300">C(n,r)</span>
                  </div>
                  <h4 className="font-bold text-white text-lg">Combination</h4>
                </div>
                <p className="text-base text-gray-300 leading-relaxed">
                  Learn combinatorial mathematics and probability theory for advanced problem solving
                </p>
              </SwapCard>
            </CardSwap>
          </div>
        </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-gradient-to-br from-black/30 via-gray-900/30 to-black/30 py-20 z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <SpotlightCard className="bg-gradient-to-br from-gray-900/90 to-black/90 backdrop-blur-sm text-white text-center shadow-2xl shadow-blue-500/10" spotlightColor="rgba(59, 130, 246, 0.2)">
            <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">{t.readyToExcel}</h2>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              {t.joinStudents}
            </p>
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="cursor-target bg-gradient-to-r from-gray-700/90 to-gray-800/90 hover:from-gray-600/90 hover:to-gray-700/90 text-white border border-gray-600/50 hover:border-gray-500/60 shadow-lg shadow-gray-900/50 px-8 py-3 transition-all duration-300"
            >
              {t.startLearning}
              <ArrowRight size={18} />
            </Button>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
};

export default Index;
