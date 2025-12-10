import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import SpotlightCard from "@/components/SpotlightCard";
import heroImage from "@/assets/hero-learning.jpg";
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
              <BookOpen size={20} />
            </div>
            SparkLearn
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/sign-in")}>
              Sign In
            </Button>
            <Button onClick={() => navigate("/sign-up")}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b pt-16">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary/5 text-primary text-sm font-medium border border-primary/10">
                  <BookOpen size={16} />
                  {t.sdgBadge}
                </div>
                <h1 className="text-4xl md:text-5xl font-bold leading-tight text-foreground">
                  {t.heroTitle}
                  <span className="text-primary">{t.heroHighlight}</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {t.heroDescription}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={() => navigate("/sign-up")}>
                  {t.getStarted}
                  <ArrowRight size={18} />
                </Button>
                <Button variant="outline" size="lg">
                  {t.learnMore}
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t">
                <div>
                  <p className="text-2xl font-bold text-foreground">10,000+</p>
                  <p className="text-sm text-muted-foreground">{t.students}</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">500+</p>
                  <p className="text-sm text-muted-foreground">{t.lessons}</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">98%</p>
                  <p className="text-sm text-muted-foreground">{t.successRate}</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <img
                src={heroImage}
                alt="Students learning together"
                className="rounded-lg shadow-lg w-full border"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4 text-foreground">{t.whyChoose}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t.whyChooseDesc}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <SpotlightCard spotlightColor="rgba(59, 130, 246, 0.2)">
            <Card className="p-8 hover:shadow-md transition-all duration-200 border bg-transparent">
              <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <BookOpen size={28} className="text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">{t.adaptiveLearning}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t.adaptiveLearningDesc}
              </p>
            </Card>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(34, 197, 94, 0.2)">
            <Card className="p-8 hover:shadow-md transition-all duration-200 border bg-transparent">
              <div className="w-14 h-14 rounded-lg bg-success/10 flex items-center justify-center mb-6">
                <Trophy size={28} className="text-success" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">{t.trackProgress}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t.trackProgressDesc}
              </p>
            </Card>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(168, 85, 247, 0.2)">
            <Card className="p-8 hover:shadow-md transition-all duration-200 border bg-transparent">
              <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center mb-6">
                <Users size={28} className="text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">{t.aiTutor}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t.aiTutorDesc}
              </p>
            </Card>
          </SpotlightCard>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-primary text-primary-foreground p-12 text-center border-0">
          <h2 className="text-3xl font-bold mb-4">{t.readyToExcel}</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {t.joinStudents}
          </p>
          <Button
            variant="secondary"
            size="lg"
            onClick={handleGetStarted}
            className="shadow-md"
          >
            {t.startLearning}
            <ArrowRight size={18} />
          </Button>
        </Card>
      </section>
    </div>
  );
};

export default Index;
