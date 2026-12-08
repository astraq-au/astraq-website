import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useLanguage, type Language } from "../i18n/LanguageContext";
import { articles, formatPublicationDate } from "../news/articles";
import { newsContainer } from "../news/layout";

const labels: Record<Language, { title: string; all: string }> = {
  en: { title: "Latest News", all: "View all news" },
  zh: { title: "最新新闻", all: "查看全部新闻" },
  es: { title: "Últimas noticias", all: "Ver todas las noticias" },
  ar: { title: "آخر الأخبار", all: "عرض كل الأخبار" },
  fr: { title: "Dernières actualités", all: "Voir toutes les actualités" },
  pt: { title: "Últimas notícias", all: "Ver todas as notícias" },
  vi: { title: "Tin mới nhất", all: "Xem tất cả tin tức" },
};

const latestArticles = [...articles]
  .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))
  .slice(0, 4);
const focusStyle =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#876635]";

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
      className="border-t border-black/8 bg-[#F7F6F3] py-10 text-black/88 sm:py-14 lg:py-16"
    >
      <div className={newsContainer}>
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-black/12 pb-5 sm:pb-6">
          <h2
            id="home-news-heading"
            className="text-[length:var(--text-section)] leading-tight font-semibold tracking-normal"
          >
            {title}
          </h2>
          <Link
            href="/news"
            className={`inline-flex min-h-11 max-w-full items-center gap-2 border border-black/42 px-4 py-2 text-base font-semibold transition-colors hover:border-black/75 hover:bg-black/5 ${focusStyle}`}
          >
            {all}
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 rtl:rotate-180"
            />
          </Link>
        </header>

        <ul className="home-news-grid mt-6 sm:mt-8">
          {latestArticles.map(article => {
            const story = article.content[locale];
            const coverIndex = article.coverImageIndex ?? 0;
            const coverImage = article.images[coverIndex];
            const coverDimensions = article.imageDimensions?.[coverIndex];
            const titleId = `home-news-title-${article.id}`;

            return (
              <li key={article.id} className="min-w-0">
                <article lang={locale} dir="ltr" className="news-copy h-full">
                  <Link
                    href={`/news/${article.id}`}
                    aria-labelledby={titleId}
                    className={`home-news-card ${coverImage ? "" : "home-news-card--text-only"} ${focusStyle}`}
                  >
                    {coverImage && (
                      <img
                        src={coverImage}
                        alt=""
                        width={coverDimensions?.width ?? 1448}
                        height={coverDimensions?.height ?? 1086}
                        loading="lazy"
                        decoding="async"
                        className="home-news-card-image"
                      />
                    )}
                    <div className="home-news-card-body">
                      <time
                        dateTime={article.publishedOn}
                        className="news-publication-date block text-black/65"
                      >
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
