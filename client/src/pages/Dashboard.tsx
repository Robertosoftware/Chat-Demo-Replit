import { useUser } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useI18n } from "@/lib/i18n";
import { ProductType } from "@shared/schema";
import { useLocation } from "wouter";
import { Gavel, Sparkles, Layers } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: user } = useUser();
  const { t } = useI18n();
  const [_, setLocation] = useLocation();

  if (!user) return null;

  const products = [
    {
      id: ProductType.VALUATION,
      title: t('valuation_title'),
      desc: t('valuation_desc'),
      icon: Gavel,
      path: "/product/valuation",
    },
    {
      id: ProductType.ENHANCER,
      title: t('enhancer_title'),
      desc: t('enhancer_desc'),
      icon: Sparkles,
      path: "/product/enhancer",
    },
    {
      id: ProductType.SIMILAR,
      title: t('similar_title'),
      desc: t('similar_desc'),
      icon: Layers,
      path: "/product/similar",
    },
  ];

  const allowedProducts = user.allowedProducts as string[];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-10 text-center space-y-3 sm:space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground"
          >
            {t('products')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Select a tool below to begin your auction workflow.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.2 }}
            >
              <ProductCard
                title={product.title}
                description={product.desc}
                icon={product.icon}
                disabled={!allowedProducts.includes(product.id) && user.role !== 'admin'}
                onClick={() => setLocation(product.path)}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
