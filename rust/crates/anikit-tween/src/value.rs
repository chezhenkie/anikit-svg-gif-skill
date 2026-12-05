//! Typed property values and the arithmetic they share.
//!
//! Time and easing live in the track; a value only knows how to interpolate it
//! and how to combine with another value of the same kind.

use crate::track::Lerp;

/// A premultiplied colour in linear light.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Color {
    pub r: f32,
    pub g: f32,
    pub b: f32,
    pub a: f32,
}

impl Color {
    pub const TRANSPARENT: Color = Color {
        r: 0.0,
        g: 0.0,
        b: 0.0,
        a: 0.0,
    };

    /// Straight linear RGB and alpha, premultiplied on the way in.
    pub fn linear(r: f32, g: f32, b: f32, a: f32) -> Color {
        Color {
            r: r * a,
            g: g * a,
            b: b * a,
            a,
        }
    }

    /// An sRGB code value with alpha, stored premultiplied in linear light.
    pub fn srgb8(r: u8, g: u8, b: u8, a: u8) -> Color {
        let alpha = a as f32 / 255.0;
        Color::linear(
            srgb_to_linear(r as f32 / 255.0),
            srgb_to_linear(g as f32 / 255.0),
            srgb_to_linear(b as f32 / 255.0),
            alpha,
        )
    }

    /// Back to an sRGB code value, unpremultiplied and rounded.
    pub fn to_srgb8(&self) -> [u8; 4] {
        let alpha = self.a.clamp(0.0, 1.0);
        if alpha <= 0.0 {
            return [0, 0, 0, 0];
        }
        [
            encode(self.r / alpha),
            encode(self.g / alpha),
            encode(self.b / alpha),
            (alpha * 255.0).round() as u8,
        ]
    }

    pub fn alpha(&self) -> f32 {
        self.a
    }
}

fn srgb_to_linear(value: f32) -> f32 {
    if value <= 0.04045 {
        value / 12.92
    } else {
        ((value + 0.055) / 1.055).powf(2.4)
    }
}

fn encode(value: f32) -> u8 {
    let value = value.clamp(0.0, 1.0);
    let srgb = if value <= 0.0031308 {
        12.92 * value
    } else {
        1.055 * value.powf(1.0 / 2.4) - 0.055
    };
    (srgb * 255.0).round().clamp(0.0, 255.0) as u8
}

impl Lerp for Color {
    fn zero() -> Color {
        Color::TRANSPARENT
    }

    fn add_scaled(&mut self, other: &Color, k: f64) {
        let k = k as f32;
        self.r += other.r * k;
        self.g += other.g * k;
        self.b += other.b * k;
        self.a += other.a * k;
    }

    fn is_finite(&self) -> bool {
        self.r.is_finite() && self.g.is_finite() && self.b.is_finite() && self.a.is_finite()
    }
}

/// A 2D affine transform in column-vector form.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Transform {
    pub m11: f64,
    pub m12: f64,
    pub m21: f64,
    pub m22: f64,
    pub tx: f64,
    pub ty: f64,
}

/// A transform split into the parts that interpolate. The rotation is a
/// scalar, so a turn past half a turn keeps its authored direction.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Pose {
    pub tx: f64,
    pub ty: f64,
    pub rotation: f64,
    pub scale_x: f64,
    pub scale_y: f64,
    pub skew: f64,
}

impl Pose {
    pub const IDENTITY: Pose = Pose {
        tx: 0.0,
        ty: 0.0,
        rotation: 0.0,
        scale_x: 1.0,
        scale_y: 1.0,
        skew: 0.0,
    };

    /// The additive zero, used by spline arithmetic. It is not the identity.
    pub const ZERO: Pose = Pose {
        tx: 0.0,
        ty: 0.0,
        rotation: 0.0,
        scale_x: 0.0,
        scale_y: 0.0,
        skew: 0.0,
    };

    pub fn translate(tx: f64, ty: f64) -> Pose {
        Pose {
            tx,
            ty,
            ..Pose::IDENTITY
        }
    }

    pub fn scale(sx: f64, sy: f64) -> Pose {
        Pose {
            scale_x: sx,
            scale_y: sy,
            ..Pose::IDENTITY
        }
    }

    pub fn rotate(radians: f64) -> Pose {
        Pose {
            rotation: radians,
            ..Pose::IDENTITY
        }
    }

    pub fn transform(&self) -> Transform {
        Transform::from_pose(self)
    }

    /// A matrix split back into parts. An angle beyond half a turn becomes the
    /// equivalent angle inside (-180, 180].
    pub fn from_transform(value: &Transform) -> Pose {
        value.decompose()
    }

    /// Compose two poses, applying `rhs` first. Rigid poses keep the angle sum,
    /// so a rotation past half a turn survives a layer.
    pub fn compose(&self, rhs: &Pose) -> Pose {
        if *self == Pose::IDENTITY {
            return *rhs;
        }
        if *rhs == Pose::IDENTITY {
            return *self;
        }
        if self.is_add_safe() && rhs.is_add_safe() {
            let (sin, cos) = self.rotation.sin_cos();
            return Pose {
                tx: self.tx + cos * rhs.tx - sin * rhs.ty,
                ty: self.ty + sin * rhs.tx + cos * rhs.ty,
                rotation: self.rotation + rhs.rotation,
                scale_x: 1.0,
                scale_y: 1.0,
                skew: 0.0,
            };
        }
        Pose::from_transform(&self.transform().mul(&rhs.transform()))
    }

    /// Component-wise accumulation: translation and angle add, scale starts at
    /// one, skew adds.
    pub fn accumulate(&self, other: &Pose) -> Pose {
        Pose {
            tx: self.tx + other.tx,
            ty: self.ty + other.ty,
            rotation: self.rotation + other.rotation,
            scale_x: self.scale_x + other.scale_x - 1.0,
            scale_y: self.scale_y + other.scale_y - 1.0,
            skew: self.skew + other.skew,
        }
    }

    pub fn is_add_safe(&self) -> bool {
        (self.scale_x - 1.0).abs() < 1e-9
            && (self.scale_y - 1.0).abs() < 1e-9
            && self.skew.abs() < 1e-9
    }

    pub fn is_finite(&self) -> bool {
        self.tx.is_finite()
            && self.ty.is_finite()
            && self.rotation.is_finite()
            && self.scale_x.is_finite()
            && self.scale_y.is_finite()
            && self.skew.is_finite()
    }

    /// Interpolate the parts, exact at both ends.
    pub fn lerp(&self, other: &Pose, t: f64) -> Pose {
        if t == 0.0 {
            return *self;
        }
        if t == 1.0 {
            return *other;
        }
        Pose {
            tx: self.tx + (other.tx - self.tx) * t,
            ty: self.ty + (other.ty - self.ty) * t,
            rotation: self.rotation + (other.rotation - self.rotation) * t,
            scale_x: self.scale_x + (other.scale_x - self.scale_x) * t,
            scale_y: self.scale_y + (other.scale_y - self.scale_y) * t,
            skew: self.skew + (other.skew - self.skew) * t,
        }
    }
}

impl Transform {
    pub const IDENTITY: Transform = Transform {
        m11: 1.0,
        m12: 0.0,
        m21: 0.0,
        m22: 1.0,
        tx: 0.0,
        ty: 0.0,
    };

    pub fn translate(tx: f64, ty: f64) -> Transform {
        Transform {
            tx,
            ty,
            ..Transform::IDENTITY
        }
    }

    pub fn scale(sx: f64, sy: f64) -> Transform {
        Transform {
            m11: sx,
            m22: sy,
            ..Transform::IDENTITY
        }
    }

    pub fn rotate(radians: f64) -> Transform {
        let (sin, cos) = radians.sin_cos();
        Transform {
            m11: cos,
            m12: sin,
            m21: -sin,
            m22: cos,
            tx: 0.0,
            ty: 0.0,
        }
    }

    /// Multiply, applying `rhs` first and then `self`.
    pub fn mul(&self, rhs: &Transform) -> Transform {
        Transform {
            m11: self.m11 * rhs.m11 + self.m21 * rhs.m12,
            m12: self.m12 * rhs.m11 + self.m22 * rhs.m12,
            m21: self.m11 * rhs.m21 + self.m21 * rhs.m22,
            m22: self.m12 * rhs.m21 + self.m22 * rhs.m22,
            tx: self.m11 * rhs.tx + self.m21 * rhs.ty + self.tx,
            ty: self.m12 * rhs.tx + self.m22 * rhs.ty + self.ty,
        }
    }

    pub fn apply(&self, x: f64, y: f64) -> [f64; 2] {
        [
            self.m11 * x + self.m21 * y + self.tx,
            self.m12 * x + self.m22 * y + self.ty,
        ]
    }

    /// Split into translation, rotation, scale and skew.
    pub fn decompose(&self) -> Pose {
        let scale_x = self.m11.hypot(self.m12);
        if scale_x == 0.0 {
            return Pose {
                tx: self.tx,
                ty: self.ty,
                rotation: 0.0,
                scale_x: 0.0,
                scale_y: self.m21.hypot(self.m22),
                skew: 0.0,
            };
        }
        let rotation = self.m12.atan2(self.m11);
        let (sin, cos) = rotation.sin_cos();
        let row1_x = self.m21 * cos + self.m22 * sin;
        let scale_y = -self.m21 * sin + self.m22 * cos;
        let skew = if scale_y.abs() > 0.0 {
            (row1_x / scale_y).atan()
        } else {
            0.0
        };
        Pose {
            tx: self.tx,
            ty: self.ty,
            rotation,
            scale_x,
            scale_y,
            skew,
        }
    }

    pub fn from_pose(value: &Pose) -> Transform {
        let (sin, cos) = value.rotation.sin_cos();
        let skew = value.skew.tan();
        Transform {
            m11: cos * value.scale_x,
            m12: sin * value.scale_x,
            m21: cos * skew * value.scale_y - sin * value.scale_y,
            m22: sin * skew * value.scale_y + cos * value.scale_y,
            tx: value.tx,
            ty: value.ty,
        }
    }
}

/// The property types the crate evaluates directly.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Value {
    Number(f64),
    Opacity(f32),
    Transform(Pose),
    Color(Color),
}

impl Value {
    pub fn kind_name(&self) -> &'static str {
        match self {
            Value::Number(_) => "number",
            Value::Opacity(_) => "opacity",
            Value::Transform(_) => "transform",
            Value::Color(_) => "color",
        }
    }

    pub fn as_number(&self) -> Option<f64> {
        match self {
            Value::Number(value) => Some(*value),
            _ => None,
        }
    }

    pub fn as_opacity(&self) -> Option<f32> {
        match self {
            Value::Opacity(value) => Some(*value),
            _ => None,
        }
    }

    pub fn as_transform(&self) -> Option<Pose> {
        match self {
            Value::Transform(value) => Some(*value),
            _ => None,
        }
    }

    pub fn as_color(&self) -> Option<Color> {
        match self {
            Value::Color(value) => Some(*value),
            _ => None,
        }
    }

    /// Clamp a value that declares a range. Opacity is clamped once, after the
    /// whole layer stack; the other types have no range.
    pub fn clamped(&self) -> Value {
        match self {
            Value::Opacity(value) => Value::Opacity(value.clamp(0.0, 1.0)),
            other => *other,
        }
    }

    /// The identity for a layer stack with no base: zero, transparent black or
    /// the identity pose, by kind.
    pub fn neutral_like(&self) -> Value {
        match self {
            Value::Number(_) => Value::Number(0.0),
            Value::Opacity(_) => Value::Opacity(0.0),
            Value::Transform(_) => Value::Transform(Pose::IDENTITY),
            Value::Color(_) => Value::Color(Color::TRANSPARENT),
        }
    }

    pub fn is_finite(&self) -> bool {
        match self {
            Value::Number(value) => value.is_finite(),
            Value::Opacity(value) => value.is_finite(),
            Value::Transform(value) => value.is_finite(),
            Value::Color(value) => value.is_finite(),
        }
    }
}

impl Lerp for Value {
    fn zero() -> Value {
        Value::Number(0.0)
    }

    fn zero_like(&self) -> Value {
        match self {
            Value::Number(_) => Value::Number(0.0),
            Value::Opacity(_) => Value::Opacity(0.0),
            Value::Transform(_) => Value::Transform(Pose::ZERO),
            Value::Color(_) => Value::Color(Color::TRANSPARENT),
        }
    }

    fn add_scaled(&mut self, other: &Value, k: f64) {
        match (self, other) {
            (Value::Number(a), Value::Number(b)) => *a += *b * k,
            (Value::Opacity(a), Value::Opacity(b)) => *a += *b * k as f32,
            (Value::Transform(a), Value::Transform(b)) => {
                a.tx += b.tx * k;
                a.ty += b.ty * k;
                a.rotation += b.rotation * k;
                a.scale_x += b.scale_x * k;
                a.scale_y += b.scale_y * k;
                a.skew += b.skew * k;
            }
            (Value::Color(a), Value::Color(b)) => a.add_scaled(b, k),
            _ => {}
        }
    }

    fn lerp(&self, other: &Value, t: f64) -> Value {
        match (self, other) {
            (Value::Number(a), Value::Number(b)) => Value::Number(a.lerp(b, t)),
            (Value::Opacity(a), Value::Opacity(b)) => Value::Opacity(a.lerp(b, t)),
            (Value::Transform(a), Value::Transform(b)) => Value::Transform(a.lerp(b, t)),
            (Value::Color(a), Value::Color(b)) => Value::Color(a.lerp(b, t)),
            _ => *other,
        }
    }

    fn same_kind(&self, other: &Value) -> bool {
        core::mem::discriminant(self) == core::mem::discriminant(other)
    }

    fn scalar(&self) -> Option<f64> {
        match self {
            Value::Number(value) => Some(*value),
            Value::Opacity(value) => Some(*value as f64),
            _ => None,
        }
    }

    fn with_scalar(&self, value: f64) -> Option<Value> {
        match self {
            Value::Number(_) => Some(Value::Number(value)),
            Value::Opacity(_) => Some(Value::Opacity(value as f32)),
            _ => None,
        }
    }

    fn is_finite(&self) -> bool {
        Value::is_finite(self)
    }

    fn mix(&self, other: &Value, t: f64) -> Value {
        match (self, other) {
            (Value::Number(a), Value::Number(b)) => Value::Number(a.mix(b, t)),
            (Value::Opacity(a), Value::Opacity(b)) => Value::Opacity(a.mix(b, t)),
            (Value::Transform(a), Value::Transform(b)) => Value::Transform(a.lerp(b, t)),
            (Value::Color(a), Value::Color(b)) => Value::Color(a.mix(b, t)),
            _ => *other,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::track::{Key, Track};

    fn close(a: f64, b: f64, tol: f64) -> bool {
        (a - b).abs() <= tol
    }

    #[test]
    fn linear_blend_of_black_and_white_is_188_in_srgb() {
        let black = Color::srgb8(0, 0, 0, 255);
        let white = Color::srgb8(255, 255, 255, 255);
        let middle = black.lerp(&white, 0.5);
        let [r, g, b, a] = middle.to_srgb8();
        assert!((186..=190).contains(&r), "{r}");
        assert_eq!(r, g);
        assert_eq!(g, b);
        assert_eq!(a, 255);
    }

    #[test]
    fn premultiplied_alpha_survives_a_round_trip() {
        let colour = Color::srgb8(200, 100, 50, 128);
        let [r, g, b, a] = colour.to_srgb8();
        assert!((r as i32 - 200).abs() <= 1, "{r}");
        assert!((g as i32 - 100).abs() <= 1, "{g}");
        assert!((b as i32 - 50).abs() <= 1, "{b}");
        assert!((a as i32 - 128).abs() <= 1, "{a}");
    }

    #[test]
    fn transform_decomposition_round_trips() {
        let value = Transform::translate(12.0, -3.0)
            .mul(&Transform::rotate(0.7))
            .mul(&Transform::scale(2.0, 0.5));
        let back = value.decompose().transform();
        assert!(close(back.m11, value.m11, 1e-9));
        assert!(close(back.m12, value.m12, 1e-9));
        assert!(close(back.m21, value.m21, 1e-9));
        assert!(close(back.m22, value.m22, 1e-9));
        assert!(close(back.tx, value.tx, 1e-9));
        assert!(close(back.ty, value.ty, 1e-9));
    }

    #[test]
    fn matrix_order_applies_the_right_hand_side_first() {
        let value =
            Transform::translate(10.0, 0.0).mul(&Transform::rotate(std::f64::consts::FRAC_PI_2));
        let [x, y] = value.apply(1.0, 0.0);
        assert!(close(x, 10.0, 1e-9));
        assert!(close(y, 1.0, 1e-9));
    }

    #[test]
    fn transform_lerp_is_exact_at_the_ends() {
        let a = Pose::translate(0.0, 0.0);
        let b = Pose::rotate(1.2).compose(&Pose::scale(2.0, 2.0));
        assert_eq!(a.lerp(&b, 0.0), a);
        assert_eq!(a.lerp(&b, 1.0), b);
        let middle = a.lerp(&b, 0.5);
        assert!(close(middle.rotation, 0.6, 1e-9));
        assert!(close(middle.scale_x, 1.5, 1e-9));
    }

    #[test]
    fn transform_lerp_extrapolates_past_the_ends() {
        let a = Pose::translate(0.0, 0.0);
        let b = Pose::translate(100.0, 0.0);
        let past = a.lerp(&b, 1.05);
        assert!(close(past.tx, 105.0, 1e-9), "{}", past.tx);
        let before = a.lerp(&b, -0.05);
        assert!(close(before.tx, -5.0, 1e-9), "{}", before.tx);
    }

    #[test]
    fn a_rotation_past_half_a_turn_keeps_its_direction() {
        for degrees in [270.0f64, 360.0, 450.0] {
            let track = Track::new(vec![
                Key::new(0, Value::Transform(Pose::rotate(0.0))),
                Key::new(
                    1_000_000,
                    Value::Transform(Pose::rotate(degrees.to_radians())),
                ),
            ]);
            let curve = track.prepare().unwrap();
            let mut previous = 0.0;
            for sample in 0..=12 {
                let time = sample * 1_000_000 / 12;
                let Value::Transform(pose) = curve.sample(time) else {
                    panic!("expected a transform");
                };
                assert!(
                    pose.rotation > previous || sample == 0,
                    "{degrees}: {sample} samples {} after {previous}",
                    pose.rotation
                );
                previous = pose.rotation;
            }
            let Value::Transform(last) = curve.sample(1_000_000) else {
                panic!("expected a transform");
            };
            assert!(close(last.rotation, degrees.to_radians(), 1e-9));
            if degrees >= 360.0 {
                let Value::Transform(middle) = curve.sample(500_000) else {
                    panic!("expected a transform");
                };
                let expected = (degrees / 2.0).to_radians();
                assert!(close(middle.rotation, expected, 1e-9));
                let matrix = middle.transform();
                assert!(
                    close(matrix.m11, expected.cos(), 1e-9),
                    "{degrees}: the matrix at the midpoint is not the half turn"
                );
            }
        }
    }

    #[test]
    fn a_rigid_composition_keeps_a_rotation_past_half_a_turn() {
        let base = Pose::translate(10.0, 0.0);
        let layer = Pose::rotate(270.0f64.to_radians());
        let out = base.compose(&layer);
        assert!(close(out.rotation, 270.0f64.to_radians(), 1e-9));
        let [x, y] = out.transform().apply(0.0, 0.0);
        assert!(close(x, 10.0, 1e-9) && close(y, 0.0, 1e-9));
    }

    #[test]
    fn add_safety_follows_scale_and_skew() {
        assert!(Pose::translate(5.0, 2.0).is_add_safe());
        assert!(Pose::rotate(0.4).is_add_safe());
        assert!(!Pose::scale(2.0, 1.0).is_add_safe());
    }

    #[test]
    fn value_kinds_do_not_mix() {
        let number = Value::Number(1.0);
        let opacity = Value::Opacity(1.0);
        assert!(number.same_kind(&Value::Number(2.0)));
        assert!(!number.same_kind(&opacity));
        assert_eq!(number.with_scalar(3.0), Some(Value::Number(3.0)));
        assert_eq!(opacity.with_scalar(0.5), Some(Value::Opacity(0.5)));
        assert_eq!(Value::Color(Color::TRANSPARENT).with_scalar(0.5), None);
    }

    #[test]
    fn opacity_is_clamped_after_the_stack() {
        assert_eq!(Value::Opacity(1.4).clamped(), Value::Opacity(1.0));
        assert_eq!(Value::Opacity(-0.2).clamped(), Value::Opacity(0.0));
        assert_eq!(Value::Number(1.4).clamped(), Value::Number(1.4));
    }

    #[test]
    fn value_tracks_keep_their_kind() {
        let track = Track::new(vec![
            Key::new(0, Value::Opacity(0.0)),
            Key::new(1_000_000, Value::Opacity(1.0)),
        ]);
        let curve = track.prepare().unwrap();
        assert_eq!(curve.sample(500_000), Value::Opacity(0.5));
    }

    #[test]
    fn auto_smoothing_keeps_the_value_kind() {
        let track = Track::new(vec![
            Key::new(0, Value::Opacity(0.0)),
            Key::new(500_000, Value::Opacity(1.0)),
            Key::new(1_000_000, Value::Opacity(0.0)),
        ])
        .smooth(crate::Smooth::Auto);
        let curve = track.prepare().unwrap();
        let value = curve.sample(250_000);
        assert!(
            matches!(value, Value::Opacity(inner) if inner > 0.0 && inner < 1.0),
            "{value:?}"
        );
    }
}
