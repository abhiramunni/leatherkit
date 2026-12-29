# Saddle stitching

Saddle stitch uses one thread with a needle at each end, both needles passing
through every hole from opposite sides. If one side ever wears through, the
other still holds — which is why hand-stitched goods outlive machine work.

The maths LeatherKit uses:

- Hole spacing = 25.4 mm ÷ stitches per inch (SPI). 7 SPI → 3.63 mm.
- Hole count = round(seam cm ÷ 2.54 × SPI) + 1, because a seam needs a hole
  at each end. A 20 cm seam at 7 SPI needs 56 holes.
- Thread length ≈ 4 × seam length + 15 cm of tails. The factor is editable:
  thick leather and chunky stitches eat more thread.

Choosing SPI: 5 is bold and rustic, 7 suits wallets, 9 is fine and dressy.
Match thread thickness to hole spacing — thin thread in wide holes looks lost,
thick thread in fine holes splits the leather.
