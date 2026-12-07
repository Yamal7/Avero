-- Trigger F-gaz: właściciel postgres (044), bez EXECUTE dla PUBLIC/anon/authenticated (046).
alter function public.hvacr_device_fgas_guard() owner to postgres;
revoke all on function public.hvacr_device_fgas_guard() from public, anon, authenticated;
revoke all on function public.hvacr_device_fgas_sync_org() from public, anon, authenticated;
