import { SelectDropdown } from '@tms/shared';

const scheduleOptions = [
  { label: 'All', value: 'ALL' },
  { label: 'Morning', value: 'MORNING' },
  { label: 'Evening', value: 'EVENING' },
  { label: 'On Demand', value: 'ON_DEMAND' },
];

export const SelectRouteScheduleTime = ({
  scheduleTime,
  setScheduleTime,
  dropdownSx,
  labelSx,
}) => {
  return (
    <SelectDropdown
      value={scheduleTime}
      onChange={setScheduleTime}
      options={scheduleOptions}
      dropdownSx={dropdownSx}
      labelSx={labelSx}
    />
  );
};
