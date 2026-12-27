export const target=1500
export const production=m=>m.actual
export const briefingDue=m=>production(m)>=target*.75
