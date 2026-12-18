import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useLanguage, type Language } from "../i18n/LanguageContext";
import { articles, formatPublicationDate } from "../news/articles";
import NewsCover from "../news/NewsCover";
import "../news/layout.css";

const labels: Record<Language, { title: string; all: string }> = {
  en: { title: "Latest News", all: "View all news" },
  zh: { title: "新闻动态", all: "查看全部新闻" },
  es: { title: "Últimas noticias", all: "Ver todas las noticias" },
  ar: { title: "آخر الأخبار", all: "عرض كل الأخبار" },
  fr: { title: "Dernières actualités", all: "Voir toutes les actualités" },
  pt: { title: "Últimas notícias", all: "Ver todas as notícias" },
  vi: { title: "Tin mới nhất", all: "Xem tất cả tin tức" },
};

const latestArticles = [...articles]
  .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))
  .slice(0, 4);

export default function HomeNewsSection() {
  const { language, isRTL } = useLanguage();
  if (!latestArticles.length) return null;

  const locale = language === "zh" ? "zh" : "en";
  const { title, all } = labels[language];

  return (
    <section
      id="home-news"
      aria-labelledby="home-news-heading"
      dir={isRTL ? "rtl" : "ltr"}
      className="home-section home-news"
    >
      <div className="home-wrap">
        <header className="home-news-header">
          <h2 id="home-news-heading" className="home-heading">{title}</h2>
          <Link href="/news" className="home-link">
            {all}
            <ArrowRight size={18} aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </header>

        <ul className="home-news-grid">
          {latestArticles.map(article => {
            const story = article.content[locale];
            const titleId = `home-news-title-${article.id}`;

            return (
              <li key={article.id} className="min-w-0">
                <article lang={locale} dir="ltr" className="news-copy h-full">
                  <Link
                    href={`/news/${article.id}`}
                    aria-labelledby={titleId}
                    className="home-news-card"
                  >
                    <NewsCover
                      article={article}
                      locale={locale}
                      loading="lazy"
                      className="home-news-card-image"
                    />
                    <div className="home-news-card-body">
                      <time dateTime={article.publishedOn}>
                        {formatPublicationDate(article.publishedOn, locale)}
                      </time>
                      <h3 id={titleId} className="home-news-card-title">
                        {story.title}
                      </h3>
                      <p className="home-news-card-summary">{story.summary}</p>
                    </div>
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
