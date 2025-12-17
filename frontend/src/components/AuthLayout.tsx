import { ReactNode } from "react";
import { motion } from "motion/react";

interface AuthLayoutProps {
    children: ReactNode;
    title: string;
    subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    return (
        <div className="min-h-screen w-full flex overflow-hidden bg-background">
            {/* Left Side - Hero/Branding */}
            <div className="hidden lg:flex w-1/2 relative bg-black items-center justify-center overflow-hidden">
                {/* Animated Background Gradients */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#4f46e5_0%,_#0f172a_50%)] opacity-50" />
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 blur-3xl rounded-full"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [0, -90, 0],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-pink-500/30 to-indigo-500/30 blur-3xl rounded-full"
                />

                {/* Content */}
                <div className="relative z-10 p-12 text-white max-w-xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h1 className="text-6xl font-bold mb-6 tracking-tight">
                            Spark<span className="text-blue-400">Learn</span>
                        </h1>
                        <p className="text-xl text-gray-300 leading-relaxed mb-8">
                            "Education is not the filling of a pail, but the lighting of a fire."
                        </p>
                        <div className="flex gap-4">
                            <div className="h-1 w-12 bg-blue-500 rounded-full" />
                            <div className="h-1 w-4 bg-gray-600 rounded-full" />
                            <div className="h-1 w-4 bg-gray-600 rounded-full" />
                        </div>
                    </motion.div>
                </div>

                {/* Glass Overlay Texture */}
                <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                {/* Mobile Background (visible only on small screens) */}
                <div className="absolute inset-0 lg:hidden bg-gradient-to-br from-gray-900 to-black z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#4f46e5_20%,_transparent_70%)] opacity-20" />
                </div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md relative z-10"
                >
                    <div className="mb-8 text-center lg:text-left">
                        <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">
                            {title}
                        </h2>
                        <p className="text-muted-foreground">
                            {subtitle}
                        </p>
                    </div>

                    <div className="bg-card/50 backdrop-blur-xl border border-border/50 shadow-2xl rounded-2xl p-6 lg:p-8">
                        {children}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
