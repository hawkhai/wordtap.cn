import { loadCetLesson } from "../data/cetLessons";
import { loadCollegeEnglishLesson } from "../data/collegeEnglishLessons";
import { loadEnglishVocabularyLesson, vocabularySelection } from "../data/englishVocabularyLessons";
import { loadKaoyanEnglishLesson } from "../data/kaoyanEnglishLessons";
import { loadNceLesson } from "../data/nceLessons";
import { loadPepEnglishLesson } from "../data/pepEnglishLessons";
import { loadPostgraduateLesson } from "../data/postgraduateLessons";
import { loadShuimuLesson } from "../data/shuimuLessons";
import type { CourseLessonSelection } from "../types/app";
import {
  formatLineStructuredTextForReading,
  formatProseForReading,
  formatShuimuForReading,
  withReadingTitle,
} from "./readingLayout";

const blockLessonLoaders = {
  shuimu: loadShuimuLesson,
  "pep-english": loadPepEnglishLesson,
  "college-english": loadCollegeEnglishLesson,
  cet: loadCetLesson,
  "kaoyan-english": loadKaoyanEnglishLesson,
  postgraduate: loadPostgraduateLesson,
};

export async function loadCourseLessonFromPath(
  selection: Omit<CourseLessonSelection, "text">,
): Promise<CourseLessonSelection> {
  const { course, path } = selection;
  if (course === "english-vocabulary") {
    return vocabularySelection(await loadEnglishVocabularyLesson(path));
  }
  if (course === "nce") {
    const detail = await loadNceLesson(path);
    const heading = `Book ${detail.bookNo} Lesson ${detail.lessonNo} ${detail.title}`;
    return {
      ...selection,
      id: detail.id,
      title: selection.title || heading,
      text: withReadingTitle(heading, formatLineStructuredTextForReading(detail.text)),
    };
  }

  const detail = await blockLessonLoaders[course](path);
  const title = selection.title || detail.title;
  const heading = course === "postgraduate" && "author" in detail && detail.author
    ? `${title} · ${detail.author}`
    : title;
  const body = course === "shuimu"
    ? formatShuimuForReading(detail.blocks, detail.text)
    : formatProseForReading(detail.blocks, detail.text);
  return { course, id: detail.id, path: detail.jsonPath, title, text: withReadingTitle(heading, body) };
}
