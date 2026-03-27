import React from "react";
import { motion } from "framer-motion";
import { Shield, TrendingUp, AlertTriangle, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const features = [
    { icon: Shield, title: "AI-Powered Detection", description: "Advanced machine learning algorithms analyze every transaction and listing for fraud patterns in real-time." },
    { icon: TrendingUp, title: "Risk Scoring", description: "Each transaction receives a fraud risk score (0-100), enabling instant decision-making on suspicious activities." },
    { icon: AlertTriangle, title: "Real-Time Alerts", description: "Instant notifications when suspicious behavior is detected, keeping marketplace integrity intact." },
    { icon: Users, title: "User Trust System", description: "Dynamic trust scores for all users, automatically adjusted based on behavior and transaction history." },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-4 border-b bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <span className="font-display text-xl font-bold text-gradient">FraudGuard AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" onClick={() => navigate("/auth")}>Sign In</Button>
          <Button className="gradient-primary text-primary-foreground" onClick={() => navigate("/auth")}>
            Get Started <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-12 py-20 md:py-32 max-w-6xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            🛡️ AI-Driven Fraud Prevention
          </span>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
            Protect Your <span className="text-gradient">Marketplace</span> From Fraud
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-6 max-w-2xl mx-auto">
            Advanced AI-powered fraud detection system that monitors transactions, analyzes user behavior,
            and flags suspicious activities in real-time.
          </p>
          <div className="flex gap-4 justify-center mt-10">
            <Button size="lg" className="gradient-primary text-primary-foreground px-8" onClick={() => navigate("/auth")}>
              Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
              View Demo
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {[
            { label: "Fraud Detected", value: "99.7%" },
            { label: "Transactions Monitored", value: "1M+" },
            { label: "Response Time", value: "<100ms" },
            { label: "False Positives", value: "<0.1%" },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-xl p-5 text-center">
              <p className="text-2xl md:text-3xl font-display font-bold text-gradient">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 py-20 max-w-6xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12">
          Powerful <span className="text-gradient">Features</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
            >
              <Card className="glass-card h-full hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4">
                    <f.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold mb-2">{f.title}</h3>
                  <p className="text-muted-foreground">{f.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="h-4 w-4 text-primary" />
          <span className="font-display font-bold">FraudGuard AI</span>
        </div>
        <p>© 2026 FraudGuard AI — AI-Driven Fraud Prevention for Online Marketplaces</p>
      </footer>
    </div>
  );
};

export default Landing;
