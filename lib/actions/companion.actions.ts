'use server';

import {auth} from "@clerk/nextjs/server";
import {createSupabaseClient} from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { matchesAny } from "@/lib/search";
import { companionSchema } from "@/lib/validation";

type CreateCompanionResult = { ok: true; id: string } | { ok: false; error: string };

// Rows that link to a companion come back with the companion nested inside.
// It is null if the companion has since been deleted.
const toCompanions = (rows: { companions: unknown }[]): Companion[] =>
    rows.flatMap(({ companions }) => companions ? [companions as Companion] : []);

export const createCompanion = async (formData: CreateCompanion): Promise<CreateCompanionResult> => {
    const { userId: author } = await auth();
    if(!author) return { ok: false, error: 'Please sign in to create a companion.' };

    const parsed = companionSchema.safeParse(formData);
    if(!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? 'Please check the form.' };
    }

    if(!(await newCompanionPermissions())) {
        return { ok: false, error: "You've reached your plan's companion limit. Upgrade to create more." };
    }

    const supabase = createSupabaseClient();

    const { data, error } = await supabase
        .from('companions')
        .insert({...parsed.data, author })
        .select();

    if(error || !data?.[0]) {
        console.error('Error creating companion:', error);
        return { ok: false, error: "We couldn't create your companion. Please try again." };
    }

    return { ok: true, id: data[0].id };
}

export const getAllCompanions = async ({ limit = 10, page = 1, subject, topic }: GetAllCompanions) => {
    const supabase = createSupabaseClient();

    let query = supabase.from('companions').select();

    if(subject) query = query.ilike('subject', `%${subject}%`);
    if(topic) query = query.or(matchesAny(['topic', 'name'], String(topic)));

    query = query.range((page - 1) * limit, page * limit - 1);

    const { data: companions, error } = await query;

    if(error) throw new Error(error.message);

    const bookmarkedIds = await getBookmarkedIds(companions.map(({ id }) => id));

    return companions.map((companion) => ({ ...companion, bookmarked: bookmarkedIds.has(companion.id) }));
}

// Which of these companions the signed-in user has bookmarked.
const getBookmarkedIds = async (companionIds: string[]): Promise<Set<string>> => {
    const { userId } = await auth();
    if(!userId || companionIds.length === 0) return new Set();

    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('bookmarks')
        .select('companion_id')
        .eq('user_id', userId)
        .in('companion_id', companionIds);

    // The library is still useful without its bookmark icons.
    if(error) console.error('Error loading bookmarks:', error);

    return new Set(data?.map(({ companion_id }) => companion_id));
}

export const getCompanion = async (id: string): Promise<Companion | undefined> => {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase
        .from('companions')
        .select()
        .eq('id', id);

    if(error) console.error('Error loading companion:', error);

    return data?.[0];
}

export const addToSessionHistory = async (companionId: string) => {
    const { userId } = await auth();
    if(!userId) return;

    const supabase = createSupabaseClient();
    const { data, error } = await supabase.from('session_history')
        .insert({
            companion_id: companionId,
            user_id: userId,
        })

    if(error) throw new Error(error.message);

    return data;
}

export const getUserSessions = async (limit = 10): Promise<Companion[]> => {
    const { userId } = await auth();
    if(!userId) return [];

    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('session_history')
        .select(`companions:companion_id (*)`)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

    if(error) throw new Error(error.message);

    return toCompanions(data);
}

export const getUserCompanions = async (): Promise<Companion[]> => {
    const { userId } = await auth();
    if(!userId) return [];

    const supabase = createSupabaseClient();
    const { data, error } = await supabase
        .from('companions')
        .select()
        .eq('author', userId)

    if(error) throw new Error(error.message);

    return data;
}

export const newCompanionPermissions = async () => {
    const { userId, has } = await auth();
    if(!userId) return false;

    const supabase = createSupabaseClient();

    let limit = 0;

    if(has({ plan: 'pro_companion' })) {
        return true;
    } else if(has({ feature: "3_companion_limit" })) {
        limit = 3;
    } else if(has({ feature: "10_companion_limit" })) {
        limit = 10;
    }

    const { error, count } = await supabase
        .from('companions')
        .select('id', { count: 'exact' })
        .eq('author', userId)

    if(error) throw new Error(error.message);

    const companionCount = count || 0;

    if(companionCount >= limit) {
        return false
    } else {
        return true;
    }
}

// Bookmarks
export const addBookmark = async (companionId: string, path: string) => {
  const { userId } = await auth();
  if (!userId) return;
  if ((await getBookmarkedIds([companionId])).has(companionId)) return;

  const supabase = createSupabaseClient();
  const { data, error } = await supabase.from("bookmarks").insert({
    companion_id: companionId,
    user_id: userId,
  });
  if (error) {
    throw new Error(error.message);
  }
  // Revalidate the path to force a re-render of the page

  revalidatePath(path);
  return data;
};

export const removeBookmark = async (companionId: string, path: string) => {
  const { userId } = await auth();
  if (!userId) return;
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("companion_id", companionId)
    .eq("user_id", userId);
  if (error) {
    throw new Error(error.message);
  }
  revalidatePath(path);
  return data;
};

// It's almost the same as getUserCompanions, but it's for the bookmarked companions
export const getBookmarkedCompanions = async (): Promise<Companion[]> => {
  const { userId } = await auth();
  if (!userId) return [];
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("bookmarks")
    .select(`companions:companion_id (*)`) // Notice the (*) to get all the companion data
    .eq("user_id", userId);
  if (error) {
    throw new Error(error.message);
  }
  // We don't need the bookmarks data, so we return only the companions
  return toCompanions(data);
};