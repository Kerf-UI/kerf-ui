import { SeatStepper } from '../seat-stepper'

export default function SeatStepperDefault() {
  return <SeatStepper label="Seats" price={19} defaultValue={3} max={10} />
}
