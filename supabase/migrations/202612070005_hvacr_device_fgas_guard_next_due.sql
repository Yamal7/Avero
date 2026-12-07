-- M1.3 follow-up: next_due też zmienia wyłącznie dokument (jak ładunek / częstotliwość).
create or replace function public.hvacr_device_fgas_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and current_setting('avero.fgas_apply', true) is distinct from '1' then
    if old.refrigerant is distinct from new.refrigerant
      or old.charge_kg is distinct from new.charge_kg
      or old.gwp is distinct from new.gwp
      or old.interval_months is distinct from new.interval_months
      or old.next_due is distinct from new.next_due
      or old.hermetic is distinct from new.hermetic
      or old.leak_detection is distinct from new.leak_detection
      or old.cro_applicable is distinct from new.cro_applicable
      or old.cro_reason is distinct from new.cro_reason then
      raise exception 'Pola F-gaz zmienia wyłącznie dokument' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

alter function public.hvacr_device_fgas_guard() owner to avero_rpc;
