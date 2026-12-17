-- Security advisor "function_search_path_mutable": pin the search_path of the
-- slug helpers so they cannot be redirected to look-alike objects in another schema.
alter function public.slugify(text) set search_path = public, extensions;
alter function public.unique_product_slug(text, uuid) set search_path = public, extensions;
alter function public.set_product_slug() set search_path = public, extensions;
