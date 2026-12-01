-- Optimize RLS policies so auth.jwt() is evaluated once per query (InitPlan)

alter policy "Users can view their own budgets"
  on public.budgets
  using (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can create their own budgets"
  on public.budgets
  with check (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can update their own budgets"
  on public.budgets
  using (((select auth.jwt()) ->> 'sub') = user_id)
  with check (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can delete their own budgets"
  on public.budgets
  using (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can view their own transactions"
  on public.transactions
  using (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can create their own transactions"
  on public.transactions
  with check (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can update their own transactions"
  on public.transactions
  using (((select auth.jwt()) ->> 'sub') = user_id)
  with check (((select auth.jwt()) ->> 'sub') = user_id);

alter policy "Users can delete their own transactions"
  on public.transactions
  using (((select auth.jwt()) ->> 'sub') = user_id);
