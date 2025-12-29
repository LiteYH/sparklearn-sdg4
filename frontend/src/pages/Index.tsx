import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import SpotlightCard from "@/components/SpotlightCard";
import CardSwap, { Card as SwapCard } from "@/components/CardSwap";
import TargetCursor from "@/components/TargetCursor";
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
    whyChoose: "Why Choose Learn4All?",
    whyChooseDesc: "Designed specifically for secondary school students with features that enhance learning effectiveness",
    adaptiveLearning: "Adaptive Learning",
    adaptiveLearningDesc: "AI-powered lessons that adjust to your learning style and pace, ensuring mastery of each concept before progressing.",
    trackProgress: "Track Progress",
    trackProgressDesc: "Monitor your learning journey with detailed analytics, achievements, and performance metrics to stay motivated.",
    aiTutor: "AI Tutor Support",
    aiTutorDesc: "Get instant assistance 24/7 with our intelligent tutor. Ask questions and receive detailed explanations anytime.",
    readyToExcel: "Ready to Excel in Your Studies?",
    joinStudents: "Join thousands of students achieving their academic goals with Learn4All",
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
    whyChoose: "Mengapa Pilih Learn4All?",
    whyChooseDesc: "Direka khusus untuk pelajar sekolah menengah dengan ciri-ciri yang meningkatkan keberkesanan pembelajaran",
    adaptiveLearning: "Pembelajaran Adaptif",
    adaptiveLearningDesc: "Pelajaran berkuasa AI yang menyesuaikan dengan gaya dan kadar pembelajaran anda, memastikan penguasaan setiap konsep sebelum meneruskan.",
    trackProgress: "Jejaki Kemajuan",
    trackProgressDesc: "Pantau perjalanan pembelajaran anda dengan analitik terperinci, pencapaian, dan metrik prestasi untuk kekal bermotivasi.",
    aiTutor: "Sokongan Tutor AI",
    aiTutorDesc: "Dapatkan bantuan segera 24/7 dengan tutor pintar kami. Tanya soalan dan terima penjelasan terperinci bila-bila masa.",
    readyToExcel: "Bersedia untuk Cemerlang dalam Pembelajaran?",
    joinStudents: "Sertai ribuan pelajar yang mencapai matlamat akademik mereka dengan Learn4All",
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
    whyChoose: "为什么选择 Learn4All？",
    whyChooseDesc: "专为中学生设计，具有提高学习效果的功能",
    adaptiveLearning: "自适应学习",
    adaptiveLearningDesc: "AI驱动的课程根据您的学习风格和节奏进行调整，确保在进步之前掌握每个概念。",
    trackProgress: "跟踪进度",
    trackProgressDesc: "通过详细的分析、成就和性能指标监控您的学习旅程，保持动力。",
    aiTutor: "AI导师支持",
    aiTutorDesc: "通过我们的智能导师获得24/7即时帮助。随时提问并获得详细解释。",
    readyToExcel: "准备好在学习中取得优异成绩吗？",
    joinStudents: "加入成千上万通过Learn4All实现学术目标的学生",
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
    <div className="min-h-screen bg-yellow-50 relative">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-40 h-40 bg-pink-400 border-4 border-black transform rotate-12 opacity-40" />
        <div className="absolute top-40 right-20 w-32 h-32 bg-cyan-400 border-4 border-black transform -rotate-6 opacity-40" />
        <div className="absolute bottom-40 left-20 w-28 h-28 bg-purple-400 border-4 border-black transform rotate-3 opacity-40" />
        <div className="absolute bottom-20 right-10 w-36 h-36 bg-green-400 border-4 border-black transform -rotate-12 opacity-40" />
        <div className="absolute top-1/2 left-5 w-20 h-20 bg-orange-400 border-4 border-black transform rotate-45 opacity-30" />
        <div className="absolute top-1/3 right-5 w-24 h-24 bg-blue-400 border-4 border-black transform -rotate-12 opacity-30" />
        <div className="absolute top-3/4 right-1/4 w-16 h-16 bg-yellow-400 border-4 border-black transform rotate-6 opacity-30" />
        <div className="absolute bottom-1/4 left-1/3 w-18 h-18 bg-teal-400 border-4 border-black transform -rotate-3 opacity-30" />
      </div>

      <TargetCursor
        spinDuration={2}
        hideDefaultCursor={true}
        parallaxOn={true}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b-8 border-black z-10 bg-gradient-to-br from-cyan-300 via-purple-300 to-pink-300">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(59,130,246,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.1),transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="space-y-10">
              <div className="space-y-8">
                <div className="flex justify-center">
                  <div className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-400 text-black text-base font-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] uppercase transform -rotate-2">
                    <BookOpen size={18} className="font-bold" />
                    {t.sdgBadge}
                  </div>
                </div>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-tight text-black">
                  {t.heroTitle}
                  <span className="text-purple-600">{t.heroHighlight}</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-800 leading-relaxed max-w-3xl mx-auto font-bold">
                  {t.heroDescription}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-20">
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-pink-400 hover:bg-pink-300 text-black font-black uppercase text-xl px-10 py-7 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
                >
                  {t.getStarted}
                  <ArrowRight size={24} className="font-bold ml-2" />
                </Button>
                <Button
                  size="lg"
                  className="bg-yellow-300 hover:bg-yellow-200 text-black font-black uppercase text-xl px-10 py-7 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
                >
                  {t.learnMore}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 max-w-2xl mx-auto">
                <div className="bg-blue-300 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
                  <p className="text-4xl md:text-5xl font-black text-black">10,000+</p>
                  <p className="text-base text-black font-black uppercase mt-2">{t.students}</p>
                </div>
                <div className="bg-green-300 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
                  <p className="text-4xl md:text-5xl font-black text-black">500+</p>
                  <p className="text-base text-black font-black uppercase mt-2">{t.lessons}</p>
                </div>
                <div className="bg-purple-300 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
                  <p className="text-4xl md:text-5xl font-black text-black">98%</p>
                  <p className="text-base text-black font-black uppercase mt-2">{t.successRate}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 bg-gradient-to-br from-green-200 via-yellow-100 to-orange-200 border-b-8 border-black z-10">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-black uppercase">{t.whyChoose}</h2>
            <p className="text-lg text-gray-800 font-bold max-w-2xl mx-auto">
              {t.whyChooseDesc}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-center">
            {/* Left side - Text Content */}
            <div className="space-y-8 order-2 lg:order-1">
              <div className="space-y-6">
                <div className="cursor-target bg-blue-400 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform -rotate-1 hover:rotate-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 bg-black border-4 border-white flex items-center justify-center shrink-0 mt-1 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.5)]">
                      <BookOpen size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black mb-2 text-black uppercase">{t.adaptiveLearning}</h3>
                      <p className="text-black leading-relaxed font-bold">
                        {t.adaptiveLearningDesc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="cursor-target bg-green-400 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform rotate-1 hover:rotate-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 bg-black border-4 border-white flex items-center justify-center shrink-0 mt-1 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.5)]">
                      <Trophy size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black mb-2 text-black uppercase">{t.trackProgress}</h3>
                      <p className="text-black leading-relaxed font-bold">
                        {t.trackProgressDesc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="cursor-target bg-purple-400 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform -rotate-1 hover:rotate-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 bg-black border-4 border-white flex items-center justify-center shrink-0 mt-1 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.5)]">
                      <Users size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black mb-2 text-black uppercase">{t.aiTutor}</h3>
                      <p className="text-black leading-relaxed font-bold">
                        {t.aiTutorDesc}
                      </p>
                    </div>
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
                <SwapCard className="p-10 bg-yellow-300 border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform rotate-2">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-black border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                      <span className="text-2xl font-black text-yellow-300">d/dx</span>
                    </div>
                    <h4 className="font-black text-black text-xl uppercase">Differentiation</h4>
                  </div>
                  <p className="text-base text-gray-800 leading-relaxed font-bold">
                    Master the art of finding rates of change and slopes of curves with advanced calculus techniques
                  </p>
                </SwapCard>

                <SwapCard className="p-10 bg-orange-300 border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform -rotate-2">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-black border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                      <span className="text-2xl font-black text-orange-300">∫</span>
                    </div>
                    <h4 className="font-black text-black text-xl uppercase">Integration</h4>
                  </div>
                  <p className="text-base text-gray-800 leading-relaxed font-bold">
                    Explore the power of finding areas under curves and solving complex integral equations
                  </p>
                </SwapCard>

                <SwapCard className="p-10 bg-cyan-300 border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 transform rotate-2">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-black border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                      <span className="text-2xl font-black text-cyan-300">C(n,r)</span>
                    </div>
                    <h4 className="font-black text-black text-xl uppercase">Combination</h4>
                  </div>
                  <p className="text-base text-gray-800 leading-relaxed font-bold">
                    Learn combinatorial mathematics and probability theory for advanced problem solving
                  </p>
                </SwapCard>
              </CardSwap>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-yellow-50 py-20 z-10">
        <div className="container mx-auto px-4 relative z-10">
          <div className="bg-gradient-to-br from-pink-300 to-orange-300 border-8 border-black p-12 text-center shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transform rotate-1 hover:rotate-0 transition-all duration-300">
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-black uppercase" style={{ textShadow: '3px 3px 0px rgba(255,255,255,0.4), -1px -1px 0px rgba(255,255,255,0.2)' }}>{t.readyToExcel}</h2>
            <p className="text-xl md:text-2xl text-black font-bold mb-10 max-w-2xl mx-auto leading-relaxed" style={{ textShadow: '2px 2px 0px rgba(255,255,255,0.3)' }}>
              {t.joinStudents}
            </p>
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="cursor-target bg-yellow-200 hover:bg-yellow-100 text-black font-black uppercase text-2xl px-14 py-8 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
            >
              <span className="drop-shadow-sm">{t.startLearning}</span>
              <ArrowRight size={24} className="font-bold ml-2" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
