-- Duration becomes text so it can hold minutes ("30") or a phrase ("30 Min", "1 hour"). Existing numbers are kept as text.
ALTER TABLE `service_detail_variants` MODIFY `duration_label` VARCHAR(50) NULL;
