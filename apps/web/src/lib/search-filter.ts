import { defaultFilter } from "cmdk";
import type { ListFilter } from "@ui-sdk/react/command";

/**
 * cmdk's ranking, kept for every search list so a search still lands where it
 * always has. ui-sdk's fuzzy filter breaks ties toward shorter names, which
 * moves the top match for about one payee search in eight and one category
 * search in three, and the register is driven by typing a few letters and Enter.
 */
export const searchScore = (text: string, query: string, keywords?: string[]) =>
  defaultFilter(text, query, keywords);

export const searchFilter: ListFilter = (item, query) =>
  searchScore(item.label, query, item.keywords);
