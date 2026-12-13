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
  courseReadingLineBreaks,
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
    const text = withReadingTitle(heading, formatLineStructuredTextForReading(detail.text));
    return {
      ...selection,
      id: detail.id,
      title: selection.title || heading,
      text,
      readingLineBreaks: detail.bodyText
        ? courseReadingLineBreaks(text, [heading, detail.question ?? "", ...detail.bodyText.split(/\n+/)])
        : undefined,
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
  const text = withReadingTitle(heading, body);
  return {
    course, id: detail.id, path: detail.jsonPath, title, text,
    readingLineBreaks: courseReadingLineBreaks(text, [heading, ...detail.blocks.map(block => block.text)]),
  };
}
